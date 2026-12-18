SELECT CASE WHEN A.BOD_ID = '-' THEN '-' ELSE TO_CHAR(B.LT_TOTAL) END AS LT_DAY
     , NVL(NULLIF(A.CELL_QTY_PACK_T, ''), '-') AS CELL_QTY_PACK
     , NVL(D.SEGMENT2, '-') AS OPERATION_GROUP_NAME
     , NVL(( SELECT H.DEPT_NAME_KO
               FROM SCM_MST_SSO_DEPT_INFO      H
              WHERE H.DEPT_ID = CASE WHEN A.DIVISION_ID = '40' THEN G.DEPT_ID ELSE NVL(TRIM(F.DEPT_ID), C.DEPT_ID) END
                AND ROWNUM = 1 ), '-') AS DEPT_NAME
     , A.*
     , CASE WHEN V.ITEM_ID IS NOT NULL AND V.CELL_TYPE IS NULL THEN 400000 ELSE FN_GET_SCP_CELL_TYPE_SORT(V.CELL_TYPE) END AS CELL_TYPE_SORT
  FROM ( SELECT A.DIVISION_ID
              , A.OPERATION_GROUP
              , A.CELL_ITEM_ID
              , A.ITEM_ID
              , ( SELECT (CASE WHEN X.NICK_NAME IS NULL THEN '-'  WHEN X.NICK_NAME = ''    THEN '-'  ELSE X.NICK_NAME END) FROM SCM_MST_ITEM_SN X  WHERE  X.ITEM_ID  = A.ITEM_ID AND X.NICK_NAME IS NOT NULL AND ROWNUM = 1 ) AS NICK_NAME
              , CASE WHEN A.OPERATION_GROUP = 'A' THEN '-' ELSE ( SELECT TO_CHAR(CEIL(V.ACCUMULATED_CHILD_QTY))
                                                                       FROM SCM_MST_MODEL_FINAL_ITEM_BOM_V V
                                                                      WHERE V.DIVISION_ID = A.DIVISION_ID AND V.OPERATION_GROUP_ID = 'A'
                                                                        AND V.MODEL_ID = A.ITEM_ID AND V.CHILD_ITEM_ID = A.CELL_ITEM_ID
                                                                        AND ROWNUM = 1 ) END AS CELL_QTY_PACK_T
              , A.TO_SITE
              , A.TO_SITE2
              , NVL(NULLIF(( SELECT M.SITE_DESCRIPTION FROM SCM_MST_SITE M WHERE M.SCM_SITE_ID = A.TO_SITE AND ROWNUM = 1 ), ''), '-') AS TO_SITE_DESCRIPTION
              , A.TO_BOH_QTY
              , A.FROM_BOH_QTY
              , NVL(NULLIF(A.INCOTERMS, ''), '-') AS INCOTERMS
              , A.FROM_SITE
              , NVL(NULLIF(( SELECT M.SITE_DESCRIPTION FROM SCM_MST_SITE M WHERE M.SCM_SITE_ID = A.FROM_SITE AND ROWNUM = 1 ), ''), '-') AS FROM_SITE_DESCRIPTION
              , NVL(NULLIF(A.TRANSPORT_MODE_LINE, ''), '-') AS TRANSPORT_MODE_LINE
              , A.BOD_ID
              , A.ATTRIBUTE10
              , A.MEASURE
              , A.COLUMN_LABEL_NAME AS MEASURE_LABEL
              , A.SORT_ORDER_NO
              , A.ATTRIBUTE3 AS MEASURE_COLOR
              , NVL(A.M_202611, 0) AS M_202611
              , NVL(A.W_20261147, 0) AS W_20261147
              , A.D_20261116
              , A.D_20261117
              , A.D_20261118
              , A.D_20261119
              , A.D_20261120
              , A.D_20261121
              , A.D_20261122
              , NVL(A.W_20261148, 0) AS W_20261148
              , A.D_20261123
              , A.D_20261124
              , A.D_20261125
              , A.D_20261126
              , A.D_20261127
              , A.D_20261128
              , A.D_20261129
              , NVL(A.W_20261149, 0) AS W_20261149
              , A.D_20261130
              , NVL(A.M_202612, 0) AS M_202612
              , NVL(A.W_20261249, 0) AS W_20261249
              , A.D_20261201
              , A.D_20261202
              , A.D_20261203
              , A.D_20261204
              , A.D_20261205
              , A.D_20261206
              , NVL(A.W_20261250, 0) AS W_20261250
              , A.D_20261207
              , A.D_20261208
              , A.D_20261209
              , A.D_20261210
              , A.D_20261211
              , A.D_20261212
              , A.D_20261213
              , NVL(A.W_20261251, 0) AS W_20261251
              , A.D_20261214
              , A.D_20261215
              , A.D_20261216
              , A.D_20261217
              , A.D_20261218
              , A.D_20261219
              , A.D_20261220
              , NVL(A.W_20261252, 0) AS W_20261252
              , A.D_20261221
              , A.D_20261222
              , A.D_20261223
              , A.D_20261224
              , A.D_20261225
              , A.D_20261226
              , A.D_20261227
              , NVL(A.W_20261253, 0) AS W_20261253
              , A.D_20261228
              , A.D_20261229
              , A.D_20261230
              , A.D_20261231
              , NVL(A.M_202701, 0) AS M_202701
              , NVL(A.W_20270153, 0) AS W_20270153
              , A.D_20270101
              , A.D_20270102
              , A.D_20270103
              , NVL(A.W_20270101, 0) AS W_20270101
              , A.D_20270104
              , A.D_20270105
              , A.D_20270106
              , A.D_20270107
              , A.D_20270108
              , A.D_20270109
              , A.D_20270110
              , NVL(A.W_20270102, 0) AS W_20270102
              , A.D_20270111
              , A.D_20270112
              , A.D_20270113
              , A.D_20270114
              , A.D_20270115
              , A.D_20270116
              , A.D_20270117
              , NVL(A.W_20270103, 0) AS W_20270103
              , A.D_20270118
              , A.D_20270119
              , A.D_20270120
              , A.D_20270121
              , A.D_20270122
              , A.D_20270123
              , A.D_20270124
              , NVL(A.W_20270104, 0) AS W_20270104
              , A.D_20270125
              , A.D_20270126
              , A.D_20270127
              , A.D_20270128
              , A.D_20270129
              , A.D_20270130
              , A.D_20270131
              , NVL(A.M_202702, 0) AS M_202702
              , NVL(A.W_20270205, 0) AS W_20270205
              , A.D_20270201
              , A.D_20270202
              , A.D_20270203
              , A.D_20270204
              , A.D_20270205
              , A.D_20270206
              , A.D_20270207
              , NVL(A.W_20270206, 0) AS W_20270206
              , A.D_20270208
              , A.D_20270209
              , A.D_20270210
              , A.D_20270211
              , A.D_20270212
              , A.D_20270213
              , A.D_20270214
              , NVL(A.W_20270207, 0) AS W_20270207
              , A.D_20270215
              , A.D_20270216
              , A.D_20270217
              , A.D_20270218
              , A.D_20270219
              , A.D_20270220
              , A.D_20270221
              , NVL(A.W_20270208, 0) AS W_20270208
              , A.D_20270222
              , A.D_20270223
              , A.D_20270224
              , A.D_20270225
              , A.D_20270226
              , A.D_20270227
              , A.D_20270228
              , NVL(A.M_202703, 0) AS M_202703
              , NVL(A.W_20270309, 0) AS W_20270309
              , A.D_20270301
              , A.D_20270302
              , A.D_20270303
              , A.D_20270304
              , A.D_20270305
              , A.D_20270306
              , A.D_20270307
              , NVL(A.W_20270310, 0) AS W_20270310
              , A.D_20270308
              , A.D_20270309
              , A.D_20270310
              , A.D_20270311
              , A.D_20270312
              , A.D_20270313
              , A.D_20270314
              , NVL(A.W_20270311, 0) AS W_20270311
              , A.D_20270315
              , A.D_20270316
              , A.D_20270317
              , A.D_20270318
              , A.D_20270319
              , A.D_20270320
              , A.D_20270321
              , NVL(A.W_20270312, 0) AS W_20270312
              , A.D_20270322
              , A.D_20270323
              , A.D_20270324
              , A.D_20270325
              , A.D_20270326
              , A.D_20270327
              , A.D_20270328
              , NVL(A.W_20270313, 0) AS W_20270313
              , A.D_20270329
              , A.D_20270330
              , A.D_20270331
              , NVL(A.M_202704, 0) AS M_202704
              , NVL(A.W_20270413, 0) AS W_20270413
              , A.D_20270401
              , A.D_20270402
              , A.D_20270403
              , A.D_20270404
              , NVL(A.W_20270414, 0) AS W_20270414
              , A.D_20270405
              , A.D_20270406
              , A.D_20270407
              , A.D_20270408
              , A.D_20270409
              , A.D_20270410
              , A.D_20270411
              , NVL(A.W_20270415, 0) AS W_20270415
              , A.D_20270412
              , A.D_20270413
              , A.D_20270414
              , A.D_20270415
              , A.D_20270416
              , A.D_20270417
              , A.D_20270418
              , NVL(A.W_20270416, 0) AS W_20270416
              , A.D_20270419
              , A.D_20270420
              , A.D_20270421
              , A.D_20270422
              , A.D_20270423
              , A.D_20270424
              , A.D_20270425
              , NVL(A.W_20270417, 0) AS W_20270417
              , A.D_20270426
              , A.D_20270427
              , A.D_20270428
              , A.D_20270429
              , A.D_20270430
              , NVL(A.M_202705, 0) AS M_202705
              , NVL(A.W_20270517, 0) AS W_20270517
              , A.D_20270501
              , A.D_20270502
              , NVL(A.W_20270518, 0) AS W_20270518
              , A.D_20270503
              , A.D_20270504
              , A.D_20270505
              , A.D_20270506
              , A.D_20270507
              , A.D_20270508
              , A.D_20270509
              , NVL(A.W_20270519, 0) AS W_20270519
              , A.D_20270510
              , A.D_20270511
              , A.D_20270512
              , A.D_20270513
              , A.D_20270514
              , A.D_20270515
              , A.D_20270516
              , NVL(A.W_20270520, 0) AS W_20270520
              , A.D_20270517
              , A.D_20270518
              , A.D_20270519
              , A.D_20270520
              , A.D_20270521
              , A.D_20270522
              , A.D_20270523
              , NVL(A.W_20270521, 0) AS W_20270521
              , A.D_20270524
              , A.D_20270525
              , A.D_20270526
              , A.D_20270527
              , A.D_20270528
              , A.D_20270529
              , A.D_20270530
              , NVL(A.W_20270522, 0) AS W_20270522
              , A.D_20270531
              , NVL(A.M_202706, 0) AS M_202706
              , NVL(A.W_20270622, 0) AS W_20270622
              , A.D_20270601
              , A.D_20270602
              , A.D_20270603
              , A.D_20270604
              , A.D_20270605
              , A.D_20270606
              , NVL(A.W_20270623, 0) AS W_20270623
              , A.D_20270607
              , A.D_20270608
              , A.D_20270609
              , A.D_20270610
              , A.D_20270611
              , A.D_20270612
              , A.D_20270613
              , NVL(A.W_20270624, 0) AS W_20270624
              , A.D_20270614
              , A.D_20270615
              , A.D_20270616
              , A.D_20270617
              , A.D_20270618
              , A.D_20270619
              , A.D_20270620
              , NVL(A.W_20270625, 0) AS W_20270625
              , A.D_20270621
              , A.D_20270622
              , A.D_20270623
              , A.D_20270624
              , A.D_20270625
              , A.D_20270626
              , A.D_20270627
              , NVL(A.W_20270626, 0) AS W_20270626
              , A.D_20270628
              , A.D_20270629
              , A.D_20270630
              , NVL(A.M_202707, 0) AS M_202707
              , NVL(A.W_20270726, 0) AS W_20270726
              , A.D_20270701
              , A.D_20270702
              , A.D_20270703
              , A.D_20270704
              , NVL(A.W_20270727, 0) AS W_20270727
              , A.D_20270705
              , A.D_20270706
              , A.D_20270707
              , A.D_20270708
              , A.D_20270709
              , A.D_20270710
              , A.D_20270711
              , NVL(A.W_20270728, 0) AS W_20270728
              , A.D_20270712
              , A.D_20270713
              , A.D_20270714
              , A.D_20270715
              , A.D_20270716
              , A.D_20270717
              , A.D_20270718
              , NVL(A.W_20270729, 0) AS W_20270729
              , A.D_20270719
              , A.D_20270720
              , A.D_20270721
              , A.D_20270722
              , A.D_20270723
              , A.D_20270724
              , A.D_20270725
              , NVL(A.W_20270730, 0) AS W_20270730
              , A.D_20270726
              , A.D_20270727
              , A.D_20270728
              , A.D_20270729
              , A.D_20270730
              , A.D_20270731
              , NVL(A.M_202708, 0) AS M_202708
              , NVL(A.W_20270830, 0) AS W_20270830
              , A.D_20270801
              , NVL(A.W_20270831, 0) AS W_20270831
              , A.D_20270802
              , A.D_20270803
              , A.D_20270804
              , A.D_20270805
              , A.D_20270806
              , A.D_20270807
              , A.D_20270808
              , NVL(A.W_20270832, 0) AS W_20270832
              , A.D_20270809
              , A.D_20270810
              , A.D_20270811
              , A.D_20270812
              , A.D_20270813
              , A.D_20270814
              , A.D_20270815
              , NVL(A.W_20270833, 0) AS W_20270833
              , A.D_20270816
              , A.D_20270817
              , A.D_20270818
              , A.D_20270819
              , A.D_20270820
              , A.D_20270821
              , A.D_20270822
              , NVL(A.W_20270834, 0) AS W_20270834
              , A.D_20270823
              , A.D_20270824
              , A.D_20270825
              , A.D_20270826
              , A.D_20270827
              , A.D_20270828
              , A.D_20270829
              , NVL(A.W_20270835, 0) AS W_20270835
              , A.D_20270830
              , A.D_20270831
              , NVL(A.M_202709, 0) AS M_202709
              , NVL(A.W_20270935, 0) AS W_20270935
              , A.D_20270901
              , A.D_20270902
              , A.D_20270903
              , A.D_20270904
              , A.D_20270905
              , NVL(A.W_20270936, 0) AS W_20270936
              , A.D_20270906
              , A.D_20270907
              , A.D_20270908
              , A.D_20270909
              , A.D_20270910
              , A.D_20270911
              , A.D_20270912
              , NVL(A.W_20270937, 0) AS W_20270937
              , A.D_20270913
              , A.D_20270914
              , A.D_20270915
              , A.D_20270916
              , A.D_20270917
              , A.D_20270918
              , A.D_20270919
              , NVL(A.W_20270938, 0) AS W_20270938
              , A.D_20270920
              , A.D_20270921
              , A.D_20270922
              , A.D_20270923
              , A.D_20270924
              , A.D_20270925
              , A.D_20270926
              , NVL(A.W_20270939, 0) AS W_20270939
              , A.D_20270927
              , A.D_20270928
              , A.D_20270929
              , A.D_20270930
              , NVL(A.M_202710, 0) AS M_202710
              , NVL(A.W_20271039, 0) AS W_20271039
              , A.D_20271001
              , A.D_20271002
              , A.D_20271003
              , NVL(A.W_20271040, 0) AS W_20271040
              , A.D_20271004
              , A.D_20271005
              , A.D_20271006
              , A.D_20271007
              , A.D_20271008
              , A.D_20271009
              , A.D_20271010
              , NVL(A.W_20271041, 0) AS W_20271041
              , A.D_20271011
              , A.D_20271012
              , A.D_20271013
              , A.D_20271014
              , A.D_20271015
              , A.D_20271016
              , A.D_20271017
              , NVL(A.W_20271042, 0) AS W_20271042
              , A.D_20271018
              , A.D_20271019
              , A.D_20271020
              , A.D_20271021
              , A.D_20271022
              , A.D_20271023
              , A.D_20271024
              , NVL(A.W_20271043, 0) AS W_20271043
              , A.D_20271025
              , A.D_20271026
              , A.D_20271027
              , A.D_20271028
              , A.D_20271029
              , A.D_20271030
              , A.D_20271031
              , NVL(A.M_202711, 0) AS M_202711
              , NVL(A.W_20271144, 0) AS W_20271144
              , A.D_20271101
              , A.D_20271102
              , A.D_20271103
              , A.D_20271104
              , A.D_20271105
              , A.D_20271106
              , A.D_20271107
              , NVL(A.W_20271145, 0) AS W_20271145
              , A.D_20271108
              , A.D_20271109
              , A.D_20271110
              , A.D_20271111
              , A.D_20271112
              , A.D_20271113
              , A.D_20271114
           FROM ( SELECT IA.DIVISION_ID
                       , IA.OPERATION_GROUP
                       , IA.CELL_ITEM_ID
                       , IA.ITEM_ID
                       , IA.TO_SITE
                       , IA.TO_SITE2
                       , IA.TO_BOH_QTY
                       , IA.FROM_BOH_QTY
                       , IA.INCOTERMS
                       , IA.FROM_SITE
                       , IA.TRANSPORT_MODE_LINE
                       , IA.BOD_ID
                       , IA.ATTRIBUTE10
                       , IA.MEASURE
                       , IA.SORT_ORDER_NO
                       , IA.COLUMN_LABEL_NAME
                       , IA.ATTRIBUTE3
                       , IB.*
                    FROM ( SELECT ROW_NUMBER() OVER (ORDER BY SA.DIVISION_ID
                                                          , SA.OPERATION_GROUP
                                                          , SA.CELL_ITEM_ID
                                                          , SA.ITEM_ID
                                                          , SA.TO_SITE
                                                          , SA.TO_SITE2
                                                          , SA.TO_BOH_QTY
                                                          , SA.FROM_BOH_QTY
                                                          , SA.INCOTERMS
                                                          , SA.FROM_SITE
                                                          , SA.TRANSPORT_MODE_LINE
                                                          , SA.BOD_ID
                                                          , SA.ATTRIBUTE10
                                                          , SA.MEASURE
                                                          , SA.SORT_ORDER_NO
                                                          , SA.COLUMN_LABEL_NAME
                                                          , SA.ATTRIBUTE3
                                                          ) AS GID
                                , SA.DIVISION_ID
                                , SA.OPERATION_GROUP
                                , SA.CELL_ITEM_ID
                                , SA.ITEM_ID
                                , SA.TO_SITE
                                , SA.TO_SITE2
                                , SA.TO_BOH_QTY
                                , SA.FROM_BOH_QTY
                                , SA.INCOTERMS
                                , SA.FROM_SITE
                                , SA.TRANSPORT_MODE_LINE
                                , SA.BOD_ID
                                , SA.ATTRIBUTE10
                                , SA.MEASURE
                                , SA.SORT_ORDER_NO
                                , SA.COLUMN_LABEL_NAME
                                , SA.ATTRIBUTE3
                             FROM ( SELECT DISTINCT DIVISION_ID
                                              , OPERATION_GROUP
                                              , CELL_ITEM_ID
                                              , ITEM_ID
                                              , TO_SITE
                                              , TO_SITE2
                                              , TO_BOH_QTY
                                              , FROM_BOH_QTY
                                              , INCOTERMS
                                              , FROM_SITE
                                              , TRANSPORT_MODE_LINE
                                              , BOD_ID
                                              , ATTRIBUTE10
                                              , MEASURE
                                              , SORT_ORDER_NO
                                              , COLUMN_LABEL_NAME
                                              , ATTRIBUTE3
                                      FROM GT_SCP0031_FNL
                                  )  SA
                         )  IA
                       , ( SELECT *
                             FROM ( SELECT /*+ LEADING(XB XF) NO_MERGE(XF) USE_HASH(XF) NO_SWAP_JOIN_INPUTS(XF) */
                                           XB.GID
                                         , XF.PIVOT_COL
                                         , XF.PIVOT_QTY
                                      FROM ( SELECT ROW_NUMBER() OVER (ORDER BY SB.DIVISION_ID
                                                                            , SB.OPERATION_GROUP
                                                                            , SB.CELL_ITEM_ID
                                                                            , SB.ITEM_ID
                                                                            , SB.TO_SITE
                                                                            , SB.TO_SITE2
                                                                            , SB.TO_BOH_QTY
                                                                            , SB.FROM_BOH_QTY
                                                                            , SB.INCOTERMS
                                                                            , SB.FROM_SITE
                                                                            , SB.TRANSPORT_MODE_LINE
                                                                            , SB.BOD_ID
                                                                            , SB.ATTRIBUTE10
                                                                            , SB.MEASURE
                                                                            , SB.SORT_ORDER_NO
                                                                            , SB.COLUMN_LABEL_NAME
                                                                            , SB.ATTRIBUTE3
                                                                            ) AS GID
                                                  , SB.DIVISION_ID
                                                  , SB.OPERATION_GROUP
                                                  , SB.CELL_ITEM_ID
                                                  , SB.ITEM_ID
                                                  , SB.TO_SITE
                                                  , SB.TO_SITE2
                                                  , SB.TO_BOH_QTY
                                                  , SB.FROM_BOH_QTY
                                                  , SB.INCOTERMS
                                                  , SB.FROM_SITE
                                                  , SB.TRANSPORT_MODE_LINE
                                                  , SB.BOD_ID
                                                  , SB.ATTRIBUTE10
                                                  , SB.MEASURE
                                                  , SB.SORT_ORDER_NO
                                                  , SB.COLUMN_LABEL_NAME
                                                  , SB.ATTRIBUTE3
                                               FROM ( SELECT DISTINCT DIVISION_ID
                                                                , OPERATION_GROUP
                                                                , CELL_ITEM_ID
                                                                , ITEM_ID
                                                                , TO_SITE
                                                                , TO_SITE2
                                                                , TO_BOH_QTY
                                                                , FROM_BOH_QTY
                                                                , INCOTERMS
                                                                , FROM_SITE
                                                                , TRANSPORT_MODE_LINE
                                                                , BOD_ID
                                                                , ATTRIBUTE10
                                                                , MEASURE
                                                                , SORT_ORDER_NO
                                                                , COLUMN_LABEL_NAME
                                                                , ATTRIBUTE3
                                                        FROM GT_SCP0031_FNL
                                                    )  SB
                                           )  XB
                                         , ( /* [E20261217-SCP0031PIVOT] 일 행 그대로, 주/월 행 먼저 합산 */
                                                 SELECT XC.DIVISION_ID
                                                      , XC.OPERATION_GROUP
                                                      , XC.CELL_ITEM_ID
                                                      , XC.ITEM_ID
                                                      , XC.TO_SITE
                                                      , XC.TO_SITE2
                                                      , XC.TO_BOH_QTY
                                                      , XC.FROM_BOH_QTY
                                                      , XC.INCOTERMS
                                                      , XC.FROM_SITE
                                                      , XC.TRANSPORT_MODE_LINE
                                                      , XC.BOD_ID
                                                      , XC.ATTRIBUTE10
                                                      , XC.MEASURE
                                                      , XC.SORT_ORDER_NO
                                                      , XC.COLUMN_LABEL_NAME
                                                      , XC.ATTRIBUTE3
                                                      , XC.YYYYMMDD AS PIVOT_COL
                                                      , XC.QTY AS PIVOT_QTY
                                                   FROM GT_SCP0031_FNL  XC
                                                 UNION ALL
                                                 SELECT XC.DIVISION_ID
                                                      , XC.OPERATION_GROUP
                                                      , XC.CELL_ITEM_ID
                                                      , XC.ITEM_ID
                                                      , XC.TO_SITE
                                                      , XC.TO_SITE2
                                                      , XC.TO_BOH_QTY
                                                      , XC.FROM_BOH_QTY
                                                      , XC.INCOTERMS
                                                      , XC.FROM_SITE
                                                      , XC.TRANSPORT_MODE_LINE
                                                      , XC.BOD_ID
                                                      , XC.ATTRIBUTE10
                                                      , XC.MEASURE
                                                      , XC.SORT_ORDER_NO
                                                      , XC.COLUMN_LABEL_NAME
                                                      , XC.ATTRIBUTE3
                                                      , 'W' || XC.ISO_WEEK AS PIVOT_COL
                                                      , SUM(CAST(XC.QTY AS NUMBER(15,2))) AS PIVOT_QTY
                                                   FROM GT_SCP0031_FNL  XC
                                                      , ( SELECT DISTINCT SC.YYYYMMDD
                                                            FROM ( SELECT ISO_WEEK
                                                                        , PARTIAL_WEEK_NAME
                                                                        , CALENDAR_YYYY
                                                                        , MAX(BASIS_YYYYMMDD) AS YYYYMMDD
                                                                     FROM SCM_SYS_CALENDAR_M
                                                                    WHERE BASIS_YYYYMMDD >= :B_FROM_YYYYMMDD1
                                                                      AND BASIS_YYYYMMDD <= :B_TO_YYYYMMDD1
                                                                    GROUP BY ISO_WEEK
                                                                           , PARTIAL_WEEK_NAME
                                                                           , CALENDAR_YYYY
                                                                 )  SC
                                                        )  XD
                                                  WHERE XD.YYYYMMDD(+) = SUBSTR(XC.YYYYMMDD, -8)
                                                    AND (   (    XC.MEASURE IN ('MODEL_INVENTORY','WH_IN_BALANCE','BALANCE','CHAR_AVAILABLE','ACTIVATE_PROGRESS','SAFETY_STOCK','GAP','DIO')
                                                                 AND XD.YYYYMMDD IS NOT NULL)
                                                         OR XC.MEASURE NOT IN ('MODEL_INVENTORY','WH_IN_BALANCE','BALANCE','CHAR_AVAILABLE','ACTIVATE_PROGRESS','LINE_TOTAL_LOAD_ENGINE','SAFETY_STOCK','GAP','DIO'))
                                                      GROUP BY XC.DIVISION_ID
                                                             , XC.OPERATION_GROUP
                                                             , XC.CELL_ITEM_ID
                                                             , XC.ITEM_ID
                                                             , XC.TO_SITE
                                                             , XC.TO_SITE2
                                                             , XC.TO_BOH_QTY
                                                             , XC.FROM_BOH_QTY
                                                             , XC.INCOTERMS
                                                             , XC.FROM_SITE
                                                             , XC.TRANSPORT_MODE_LINE
                                                             , XC.BOD_ID
                                                             , XC.ATTRIBUTE10
                                                             , XC.MEASURE
                                                             , XC.SORT_ORDER_NO
                                                             , XC.COLUMN_LABEL_NAME
                                                             , XC.ATTRIBUTE3
                                                             , XC.ISO_WEEK
                                                 UNION ALL
                                                 SELECT XC.DIVISION_ID
                                                      , XC.OPERATION_GROUP
                                                      , XC.CELL_ITEM_ID
                                                      , XC.ITEM_ID
                                                      , XC.TO_SITE
                                                      , XC.TO_SITE2
                                                      , XC.TO_BOH_QTY
                                                      , XC.FROM_BOH_QTY
                                                      , XC.INCOTERMS
                                                      , XC.FROM_SITE
                                                      , XC.TRANSPORT_MODE_LINE
                                                      , XC.BOD_ID
                                                      , XC.ATTRIBUTE10
                                                      , XC.MEASURE
                                                      , XC.SORT_ORDER_NO
                                                      , XC.COLUMN_LABEL_NAME
                                                      , XC.ATTRIBUTE3
                                                      , 'M' || XC.YYYYMM AS PIVOT_COL
                                                      , SUM(CAST(XC.QTY AS NUMBER(15,2))) AS PIVOT_QTY
                                                   FROM GT_SCP0031_FNL  XC
                                                      , ( SELECT DISTINCT SD.YYYYMMDD
                                                            FROM ( SELECT BASIS_YYYYMM
                                                                        , MAX(BASIS_YYYYMMDD) AS YYYYMMDD
                                                                     FROM SCM_SYS_CALENDAR_M
                                                                    WHERE BASIS_YYYYMMDD >= :B_FROM_YYYYMMDD2
                                                                      AND BASIS_YYYYMMDD <= :B_TO_YYYYMMDD2
                                                                    GROUP BY BASIS_YYYYMM
                                                                 )  SD
                                                        )  XE
                                                  WHERE XE.YYYYMMDD(+) = SUBSTR(XC.YYYYMMDD, -8)
                                                    AND (   (    XC.MEASURE IN ('MODEL_INVENTORY','WH_IN_BALANCE','BALANCE','CHAR_AVAILABLE','ACTIVATE_PROGRESS','SAFETY_STOCK','GAP','DIO')
                                                                 AND XE.YYYYMMDD IS NOT NULL)
                                                         OR XC.MEASURE NOT IN ('MODEL_INVENTORY','WH_IN_BALANCE','BALANCE','CHAR_AVAILABLE','ACTIVATE_PROGRESS','LINE_TOTAL_LOAD_ENGINE','SAFETY_STOCK','GAP','DIO'))
                                                      GROUP BY XC.DIVISION_ID
                                                             , XC.OPERATION_GROUP
                                                             , XC.CELL_ITEM_ID
                                                             , XC.ITEM_ID
                                                             , XC.TO_SITE
                                                             , XC.TO_SITE2
                                                             , XC.TO_BOH_QTY
                                                             , XC.FROM_BOH_QTY
                                                             , XC.INCOTERMS
                                                             , XC.FROM_SITE
                                                             , XC.TRANSPORT_MODE_LINE
                                                             , XC.BOD_ID
                                                             , XC.ATTRIBUTE10
                                                             , XC.MEASURE
                                                             , XC.SORT_ORDER_NO
                                                             , XC.COLUMN_LABEL_NAME
                                                             , XC.ATTRIBUTE3
                                                             , XC.YYYYMM
                                           )  XF
                                     WHERE NVL(XF.DIVISION_ID, RPAD('*', 121, '*')) = NVL(XB.DIVISION_ID, RPAD('*', 121, '*'))
                                       AND NVL(XF.OPERATION_GROUP, RPAD('*', 61, '*')) = NVL(XB.OPERATION_GROUP, RPAD('*', 61, '*'))
                                       AND NVL(XF.CELL_ITEM_ID, RPAD('*', 601, '*')) = NVL(XB.CELL_ITEM_ID, RPAD('*', 601, '*'))
                                       AND NVL(XF.ITEM_ID, RPAD('*', 201, '*')) = NVL(XB.ITEM_ID, RPAD('*', 201, '*'))
                                       AND NVL(XF.TO_SITE, RPAD('*', 121, '*')) = NVL(XB.TO_SITE, RPAD('*', 121, '*'))
                                       AND NVL(XF.TO_SITE2, RPAD('*', 121, '*')) = NVL(XB.TO_SITE2, RPAD('*', 121, '*'))
                                       AND NVL(XF.TO_BOH_QTY, 0.5) = NVL(XB.TO_BOH_QTY, 0.5)
                                       AND NVL(XF.FROM_BOH_QTY, 0.5) = NVL(XB.FROM_BOH_QTY, 0.5)
                                       AND NVL(XF.INCOTERMS, RPAD('*', 41, '*')) = NVL(XB.INCOTERMS, RPAD('*', 41, '*'))
                                       AND NVL(XF.FROM_SITE, RPAD('*', 121, '*')) = NVL(XB.FROM_SITE, RPAD('*', 121, '*'))
                                       AND NVL(XF.TRANSPORT_MODE_LINE, RPAD('*', 201, '*')) = NVL(XB.TRANSPORT_MODE_LINE, RPAD('*', 201, '*'))
                                       AND NVL(XF.BOD_ID, RPAD('*', 601, '*')) = NVL(XB.BOD_ID, RPAD('*', 601, '*'))
                                       AND NVL(XF.ATTRIBUTE10, RPAD('*', 601, '*')) = NVL(XB.ATTRIBUTE10, RPAD('*', 601, '*'))
                                       AND NVL(XF.MEASURE, RPAD('*', 201, '*')) = NVL(XB.MEASURE, RPAD('*', 201, '*'))
                                       AND NVL(XF.SORT_ORDER_NO, 0.5) = NVL(XB.SORT_ORDER_NO, 0.5)
                                       AND NVL(XF.COLUMN_LABEL_NAME, RPAD('*', 301, '*')) = NVL(XB.COLUMN_LABEL_NAME, RPAD('*', 301, '*'))
                                       AND NVL(XF.ATTRIBUTE3, RPAD('*', 601, '*')) = NVL(XB.ATTRIBUTE3, RPAD('*', 601, '*'))
                                  )
                            PIVOT ( SUM(PIVOT_QTY) FOR PIVOT_COL IN (
 'M202611' AS M_202611
, 'W261147' AS W_20261147
, 'D_20261116' AS D_20261116
, 'D_20261117' AS D_20261117
, 'D_20261118' AS D_20261118
, 'D_20261119' AS D_20261119
, 'D_20261120' AS D_20261120
, 'D_20261121' AS D_20261121
, 'D_20261122' AS D_20261122
, 'W261148' AS W_20261148
, 'D_20261123' AS D_20261123
, 'D_20261124' AS D_20261124
, 'D_20261125' AS D_20261125
, 'D_20261126' AS D_20261126
, 'D_20261127' AS D_20261127
, 'D_20261128' AS D_20261128
, 'D_20261129' AS D_20261129
, 'W261149' AS W_20261149
, 'D_20261130' AS D_20261130
, 'M202612' AS M_202612
, 'W261249' AS W_20261249
, 'D_20261201' AS D_20261201
, 'D_20261202' AS D_20261202
, 'D_20261203' AS D_20261203
, 'D_20261204' AS D_20261204
, 'D_20261205' AS D_20261205
, 'D_20261206' AS D_20261206
, 'W261250' AS W_20261250
, 'D_20261207' AS D_20261207
, 'D_20261208' AS D_20261208
, 'D_20261209' AS D_20261209
, 'D_20261210' AS D_20261210
, 'D_20261211' AS D_20261211
, 'D_20261212' AS D_20261212
, 'D_20261213' AS D_20261213
, 'W261251' AS W_20261251
, 'D_20261214' AS D_20261214
, 'D_20261215' AS D_20261215
, 'D_20261216' AS D_20261216
, 'D_20261217' AS D_20261217
, 'D_20261218' AS D_20261218
, 'D_20261219' AS D_20261219
, 'D_20261220' AS D_20261220
, 'W261252' AS W_20261252
, 'D_20261221' AS D_20261221
, 'D_20261222' AS D_20261222
, 'D_20261223' AS D_20261223
, 'D_20261224' AS D_20261224
, 'D_20261225' AS D_20261225
, 'D_20261226' AS D_20261226
, 'D_20261227' AS D_20261227
, 'W261253' AS W_20261253
, 'D_20261228' AS D_20261228
, 'D_20261229' AS D_20261229
, 'D_20261230' AS D_20261230
, 'D_20261231' AS D_20261231
, 'M202701' AS M_202701
, 'W270153' AS W_20270153
, 'D_20270101' AS D_20270101
, 'D_20270102' AS D_20270102
, 'D_20270103' AS D_20270103
, 'W270101' AS W_20270101
, 'D_20270104' AS D_20270104
, 'D_20270105' AS D_20270105
, 'D_20270106' AS D_20270106
, 'D_20270107' AS D_20270107
, 'D_20270108' AS D_20270108
, 'D_20270109' AS D_20270109
, 'D_20270110' AS D_20270110
, 'W270102' AS W_20270102
, 'D_20270111' AS D_20270111
, 'D_20270112' AS D_20270112
, 'D_20270113' AS D_20270113
, 'D_20270114' AS D_20270114
, 'D_20270115' AS D_20270115
, 'D_20270116' AS D_20270116
, 'D_20270117' AS D_20270117
, 'W270103' AS W_20270103
, 'D_20270118' AS D_20270118
, 'D_20270119' AS D_20270119
, 'D_20270120' AS D_20270120
, 'D_20270121' AS D_20270121
, 'D_20270122' AS D_20270122
, 'D_20270123' AS D_20270123
, 'D_20270124' AS D_20270124
, 'W270104' AS W_20270104
, 'D_20270125' AS D_20270125
, 'D_20270126' AS D_20270126
, 'D_20270127' AS D_20270127
, 'D_20270128' AS D_20270128
, 'D_20270129' AS D_20270129
, 'D_20270130' AS D_20270130
, 'D_20270131' AS D_20270131
, 'M202702' AS M_202702
, 'W270205' AS W_20270205
, 'D_20270201' AS D_20270201
, 'D_20270202' AS D_20270202
, 'D_20270203' AS D_20270203
, 'D_20270204' AS D_20270204
, 'D_20270205' AS D_20270205
, 'D_20270206' AS D_20270206
, 'D_20270207' AS D_20270207
, 'W270206' AS W_20270206
, 'D_20270208' AS D_20270208
, 'D_20270209' AS D_20270209
, 'D_20270210' AS D_20270210
, 'D_20270211' AS D_20270211
, 'D_20270212' AS D_20270212
, 'D_20270213' AS D_20270213
, 'D_20270214' AS D_20270214
, 'W270207' AS W_20270207
, 'D_20270215' AS D_20270215
, 'D_20270216' AS D_20270216
, 'D_20270217' AS D_20270217
, 'D_20270218' AS D_20270218
, 'D_20270219' AS D_20270219
, 'D_20270220' AS D_20270220
, 'D_20270221' AS D_20270221
, 'W270208' AS W_20270208
, 'D_20270222' AS D_20270222
, 'D_20270223' AS D_20270223
, 'D_20270224' AS D_20270224
, 'D_20270225' AS D_20270225
, 'D_20270226' AS D_20270226
, 'D_20270227' AS D_20270227
, 'D_20270228' AS D_20270228
, 'M202703' AS M_202703
, 'W270309' AS W_20270309
, 'D_20270301' AS D_20270301
, 'D_20270302' AS D_20270302
, 'D_20270303' AS D_20270303
, 'D_20270304' AS D_20270304
, 'D_20270305' AS D_20270305
, 'D_20270306' AS D_20270306
, 'D_20270307' AS D_20270307
, 'W270310' AS W_20270310
, 'D_20270308' AS D_20270308
, 'D_20270309' AS D_20270309
, 'D_20270310' AS D_20270310
, 'D_20270311' AS D_20270311
, 'D_20270312' AS D_20270312
, 'D_20270313' AS D_20270313
, 'D_20270314' AS D_20270314
, 'W270311' AS W_20270311
, 'D_20270315' AS D_20270315
, 'D_20270316' AS D_20270316
, 'D_20270317' AS D_20270317
, 'D_20270318' AS D_20270318
, 'D_20270319' AS D_20270319
, 'D_20270320' AS D_20270320
, 'D_20270321' AS D_20270321
, 'W270312' AS W_20270312
, 'D_20270322' AS D_20270322
, 'D_20270323' AS D_20270323
, 'D_20270324' AS D_20270324
, 'D_20270325' AS D_20270325
, 'D_20270326' AS D_20270326
, 'D_20270327' AS D_20270327
, 'D_20270328' AS D_20270328
, 'W270313' AS W_20270313
, 'D_20270329' AS D_20270329
, 'D_20270330' AS D_20270330
, 'D_20270331' AS D_20270331
, 'M202704' AS M_202704
, 'W270413' AS W_20270413
, 'D_20270401' AS D_20270401
, 'D_20270402' AS D_20270402
, 'D_20270403' AS D_20270403
, 'D_20270404' AS D_20270404
, 'W270414' AS W_20270414
, 'D_20270405' AS D_20270405
, 'D_20270406' AS D_20270406
, 'D_20270407' AS D_20270407
, 'D_20270408' AS D_20270408
, 'D_20270409' AS D_20270409
, 'D_20270410' AS D_20270410
, 'D_20270411' AS D_20270411
, 'W270415' AS W_20270415
, 'D_20270412' AS D_20270412
, 'D_20270413' AS D_20270413
, 'D_20270414' AS D_20270414
, 'D_20270415' AS D_20270415
, 'D_20270416' AS D_20270416
, 'D_20270417' AS D_20270417
, 'D_20270418' AS D_20270418
, 'W270416' AS W_20270416
, 'D_20270419' AS D_20270419
, 'D_20270420' AS D_20270420
, 'D_20270421' AS D_20270421
, 'D_20270422' AS D_20270422
, 'D_20270423' AS D_20270423
, 'D_20270424' AS D_20270424
, 'D_20270425' AS D_20270425
, 'W270417' AS W_20270417
, 'D_20270426' AS D_20270426
, 'D_20270427' AS D_20270427
, 'D_20270428' AS D_20270428
, 'D_20270429' AS D_20270429
, 'D_20270430' AS D_20270430
, 'M202705' AS M_202705
, 'W270517' AS W_20270517
, 'D_20270501' AS D_20270501
, 'D_20270502' AS D_20270502
, 'W270518' AS W_20270518
, 'D_20270503' AS D_20270503
, 'D_20270504' AS D_20270504
, 'D_20270505' AS D_20270505
, 'D_20270506' AS D_20270506
, 'D_20270507' AS D_20270507
, 'D_20270508' AS D_20270508
, 'D_20270509' AS D_20270509
, 'W270519' AS W_20270519
, 'D_20270510' AS D_20270510
, 'D_20270511' AS D_20270511
, 'D_20270512' AS D_20270512
, 'D_20270513' AS D_20270513
, 'D_20270514' AS D_20270514
, 'D_20270515' AS D_20270515
, 'D_20270516' AS D_20270516
, 'W270520' AS W_20270520
, 'D_20270517' AS D_20270517
, 'D_20270518' AS D_20270518
, 'D_20270519' AS D_20270519
, 'D_20270520' AS D_20270520
, 'D_20270521' AS D_20270521
, 'D_20270522' AS D_20270522
, 'D_20270523' AS D_20270523
, 'W270521' AS W_20270521
, 'D_20270524' AS D_20270524
, 'D_20270525' AS D_20270525
, 'D_20270526' AS D_20270526
, 'D_20270527' AS D_20270527
, 'D_20270528' AS D_20270528
, 'D_20270529' AS D_20270529
, 'D_20270530' AS D_20270530
, 'W270522' AS W_20270522
, 'D_20270531' AS D_20270531
, 'M202706' AS M_202706
, 'W270622' AS W_20270622
, 'D_20270601' AS D_20270601
, 'D_20270602' AS D_20270602
, 'D_20270603' AS D_20270603
, 'D_20270604' AS D_20270604
, 'D_20270605' AS D_20270605
, 'D_20270606' AS D_20270606
, 'W270623' AS W_20270623
, 'D_20270607' AS D_20270607
, 'D_20270608' AS D_20270608
, 'D_20270609' AS D_20270609
, 'D_20270610' AS D_20270610
, 'D_20270611' AS D_20270611
, 'D_20270612' AS D_20270612
, 'D_20270613' AS D_20270613
, 'W270624' AS W_20270624
, 'D_20270614' AS D_20270614
, 'D_20270615' AS D_20270615
, 'D_20270616' AS D_20270616
, 'D_20270617' AS D_20270617
, 'D_20270618' AS D_20270618
, 'D_20270619' AS D_20270619
, 'D_20270620' AS D_20270620
, 'W270625' AS W_20270625
, 'D_20270621' AS D_20270621
, 'D_20270622' AS D_20270622
, 'D_20270623' AS D_20270623
, 'D_20270624' AS D_20270624
, 'D_20270625' AS D_20270625
, 'D_20270626' AS D_20270626
, 'D_20270627' AS D_20270627
, 'W270626' AS W_20270626
, 'D_20270628' AS D_20270628
, 'D_20270629' AS D_20270629
, 'D_20270630' AS D_20270630
, 'M202707' AS M_202707
, 'W270726' AS W_20270726
, 'D_20270701' AS D_20270701
, 'D_20270702' AS D_20270702
, 'D_20270703' AS D_20270703
, 'D_20270704' AS D_20270704
, 'W270727' AS W_20270727
, 'D_20270705' AS D_20270705
, 'D_20270706' AS D_20270706
, 'D_20270707' AS D_20270707
, 'D_20270708' AS D_20270708
, 'D_20270709' AS D_20270709
, 'D_20270710' AS D_20270710
, 'D_20270711' AS D_20270711
, 'W270728' AS W_20270728
, 'D_20270712' AS D_20270712
, 'D_20270713' AS D_20270713
, 'D_20270714' AS D_20270714
, 'D_20270715' AS D_20270715
, 'D_20270716' AS D_20270716
, 'D_20270717' AS D_20270717
, 'D_20270718' AS D_20270718
, 'W270729' AS W_20270729
, 'D_20270719' AS D_20270719
, 'D_20270720' AS D_20270720
, 'D_20270721' AS D_20270721
, 'D_20270722' AS D_20270722
, 'D_20270723' AS D_20270723
, 'D_20270724' AS D_20270724
, 'D_20270725' AS D_20270725
, 'W270730' AS W_20270730
, 'D_20270726' AS D_20270726
, 'D_20270727' AS D_20270727
, 'D_20270728' AS D_20270728
, 'D_20270729' AS D_20270729
, 'D_20270730' AS D_20270730
, 'D_20270731' AS D_20270731
, 'M202708' AS M_202708
, 'W270830' AS W_20270830
, 'D_20270801' AS D_20270801
, 'W270831' AS W_20270831
, 'D_20270802' AS D_20270802
, 'D_20270803' AS D_20270803
, 'D_20270804' AS D_20270804
, 'D_20270805' AS D_20270805
, 'D_20270806' AS D_20270806
, 'D_20270807' AS D_20270807
, 'D_20270808' AS D_20270808
, 'W270832' AS W_20270832
, 'D_20270809' AS D_20270809
, 'D_20270810' AS D_20270810
, 'D_20270811' AS D_20270811
, 'D_20270812' AS D_20270812
, 'D_20270813' AS D_20270813
, 'D_20270814' AS D_20270814
, 'D_20270815' AS D_20270815
, 'W270833' AS W_20270833
, 'D_20270816' AS D_20270816
, 'D_20270817' AS D_20270817
, 'D_20270818' AS D_20270818
, 'D_20270819' AS D_20270819
, 'D_20270820' AS D_20270820
, 'D_20270821' AS D_20270821
, 'D_20270822' AS D_20270822
, 'W270834' AS W_20270834
, 'D_20270823' AS D_20270823
, 'D_20270824' AS D_20270824
, 'D_20270825' AS D_20270825
, 'D_20270826' AS D_20270826
, 'D_20270827' AS D_20270827
, 'D_20270828' AS D_20270828
, 'D_20270829' AS D_20270829
, 'W270835' AS W_20270835
, 'D_20270830' AS D_20270830
, 'D_20270831' AS D_20270831
, 'M202709' AS M_202709
, 'W270935' AS W_20270935
, 'D_20270901' AS D_20270901
, 'D_20270902' AS D_20270902
, 'D_20270903' AS D_20270903
, 'D_20270904' AS D_20270904
, 'D_20270905' AS D_20270905
, 'W270936' AS W_20270936
, 'D_20270906' AS D_20270906
, 'D_20270907' AS D_20270907
, 'D_20270908' AS D_20270908
, 'D_20270909' AS D_20270909
, 'D_20270910' AS D_20270910
, 'D_20270911' AS D_20270911
, 'D_20270912' AS D_20270912
, 'W270937' AS W_20270937
, 'D_20270913' AS D_20270913
, 'D_20270914' AS D_20270914
, 'D_20270915' AS D_20270915
, 'D_20270916' AS D_20270916
, 'D_20270917' AS D_20270917
, 'D_20270918' AS D_20270918
, 'D_20270919' AS D_20270919
, 'W270938' AS W_20270938
, 'D_20270920' AS D_20270920
, 'D_20270921' AS D_20270921
, 'D_20270922' AS D_20270922
, 'D_20270923' AS D_20270923
, 'D_20270924' AS D_20270924
, 'D_20270925' AS D_20270925
, 'D_20270926' AS D_20270926
, 'W270939' AS W_20270939
, 'D_20270927' AS D_20270927
, 'D_20270928' AS D_20270928
, 'D_20270929' AS D_20270929
, 'D_20270930' AS D_20270930
, 'M202710' AS M_202710
, 'W271039' AS W_20271039
, 'D_20271001' AS D_20271001
, 'D_20271002' AS D_20271002
, 'D_20271003' AS D_20271003
, 'W271040' AS W_20271040
, 'D_20271004' AS D_20271004
, 'D_20271005' AS D_20271005
, 'D_20271006' AS D_20271006
, 'D_20271007' AS D_20271007
, 'D_20271008' AS D_20271008
, 'D_20271009' AS D_20271009
, 'D_20271010' AS D_20271010
, 'W271041' AS W_20271041
, 'D_20271011' AS D_20271011
, 'D_20271012' AS D_20271012
, 'D_20271013' AS D_20271013
, 'D_20271014' AS D_20271014
, 'D_20271015' AS D_20271015
, 'D_20271016' AS D_20271016
, 'D_20271017' AS D_20271017
, 'W271042' AS W_20271042
, 'D_20271018' AS D_20271018
, 'D_20271019' AS D_20271019
, 'D_20271020' AS D_20271020
, 'D_20271021' AS D_20271021
, 'D_20271022' AS D_20271022
, 'D_20271023' AS D_20271023
, 'D_20271024' AS D_20271024
, 'W271043' AS W_20271043
, 'D_20271025' AS D_20271025
, 'D_20271026' AS D_20271026
, 'D_20271027' AS D_20271027
, 'D_20271028' AS D_20271028
, 'D_20271029' AS D_20271029
, 'D_20271030' AS D_20271030
, 'D_20271031' AS D_20271031
, 'M202711' AS M_202711
, 'W271144' AS W_20271144
, 'D_20271101' AS D_20271101
, 'D_20271102' AS D_20271102
, 'D_20271103' AS D_20271103
, 'D_20271104' AS D_20271104
, 'D_20271105' AS D_20271105
, 'D_20271106' AS D_20271106
, 'D_20271107' AS D_20271107
, 'W271145' AS W_20271145
, 'D_20271108' AS D_20271108
, 'D_20271109' AS D_20271109
, 'D_20271110' AS D_20271110
, 'D_20271111' AS D_20271111
, 'D_20271112' AS D_20271112
, 'D_20271113' AS D_20271113
, 'D_20271114' AS D_20271114
                                  ) )
                         )  IB
                   WHERE IB.GID = IA.GID
                )  A

       )  A
     , SCP_ANL_BOD_N_V_PLAN_H         B
     , SCM_ADM_LOOKUP_MASTER_DETAIL   D
     , SCM_MST_SITE                   E
     , SCM_MST_SITE_DEPT_REP_V    C
     , ( SELECT XA.*
              , ROW_NUMBER() OVER (PARTITION BY XA.DIVISION_ID, XA.SCM_SITE_ID, XA.ITEM_ID ORDER BY XA.PROJECT_CODE) AS RANK_NUMBER
           FROM SCM_MST_SITE_ITEM      XA
          WHERE XA.VALID_YN = 'Y'
       )  F
     , SCM_MST_SSO_USER_INFO          G
     , SCM_MST_FINAL_ITEM_V           V
 WHERE B.DIVISION_ID(+) = A.DIVISION_ID
   AND B.BOD_ID(+)      = A.BOD_ID
   AND B.FROM_SITE(+)   = A.FROM_SITE
   AND B.PLAN_NAME(+)   = '20261116'
   AND B.PLAN_TYPE(+)   = 'FN'
   AND B.PLAN_SEQ(+)    = 1
   AND D.LOOKUP_TYPE(+) = 'OPERATION_GROUP'
   AND D.SEGMENT1(+)    = A.OPERATION_GROUP
   AND E.DIVISION_ID(+) = A.DIVISION_ID
   AND E.SCM_SITE_ID(+) = A.TO_SITE
   AND E.VALID_YN(+)    = 'Y'
   AND C.DIVISION_ID(+) = E.DIVISION_ID
   AND C.SCM_SITE_ID(+) = E.SCM_SITE_ID
   AND F.DIVISION_ID(+) = A.DIVISION_ID
   AND F.SCM_SITE_ID(+) = A.TO_SITE
   AND F.ITEM_ID(+)     = A.ITEM_ID
   AND F.VALID_YN(+)    = 'Y'
   AND F.RANK_NUMBER(+) = 1
   AND SUBSTR(F.OWNER, 1, CASE WHEN INSTR(F.OWNER, ',') = 0 THEN LENGTH(RTRIM(F.OWNER)) ELSE INSTR(F.OWNER, ',') - 1 END) = G.USER_ID(+)
   AND V.DIVISION_ID(+)         = A.DIVISION_ID
   AND V.ITEM_ID(+)             = A.ITEM_ID
   AND V.OPERATION_GROUP_ID(+)  = A.OPERATION_GROUP
   AND V.DIVISION_ID(+)         = :B_DIVISION_ID
 ORDER BY A.DIVISION_ID
        , A.CELL_ITEM_ID
        , A.OPERATION_GROUP DESC NULLS LAST
        , V.RACK_YN DESC NULLS LAST
        , V.DC_YN DESC NULLS LAST
        , CELL_TYPE_SORT
        , A.ITEM_ID
        , A.ATTRIBUTE10 NULLS FIRST
        , NLSSORT(A.TO_SITE, 'NLS_SORT=BINARY_CI') DESC NULLS LAST
        , A.INCOTERMS
        , A.FROM_SITE
        , A.SORT_ORDER_NO NULLS FIRST
        , A.TRANSPORT_MODE_LINE
        , A.BOD_ID
        , NLSSORT(A.MEASURE_LABEL, 'NLS_SORT=BINARY_CI') DESC NULLS LAST

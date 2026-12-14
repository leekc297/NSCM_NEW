# -*- coding: utf-8 -*-
"""[E20261209-SSP0060RUN] PKG_SSP0060 BODY 수정본(TOBE)과 시험 사본(PKG_SSP0060_PT) 만들기
4-1 WH_STOCK, 4-3 SHIP_AVAL_GAP 의 행마다 GT_0060_RESULT 를 다시 읽는 스칼라 서브쿼리 → 누적 합계 1번 읽기"""
import pathlib
H = pathlib.Path(__file__).resolve().parent
src = (H / 'PKG_SSP0060.BODY.ASIS.sql').read_text(encoding='utf-8')
L = src.split('\n')
def seg(a, b): return '\n'.join(L[a-1:b])   # a~b 줄(1부터)
O1 = seg(3456, 3476)   # 4-1 스칼라 서브쿼리 ~ IA
O2 = seg(3561, 3586)   # 4-3 스칼라 서브쿼리 ~ IA
assert O1.lstrip().startswith(", (SELECT NVL(SUM(CASE WHEN SA.MEASURE = 'SHIP_PLAN'") and O1.rstrip().endswith('CONFIRM_DAY) IA'), O1
assert O2.lstrip().startswith(", (SELECT NVL(SUM(CASE WHEN SA.MEASURE = 'SHIP_PLAN'") and O2.rstrip().endswith('YYYYMMDD, CONFIRM_DAY) IA;'), O2
KEYNULL = "DIVISION_ID IS NULL OR FROM_SITE IS NULL OR ITEM_ID IS NULL OR YYYYMMDD IS NULL"
N1 = """                 , IA.NET_QTY + NVL(B.BOH_QTY, 0) AS QTY   /* [E20261209-SSP0060RUN] 전일까지 누적, 행마다 다시 읽지 않음 */
                 , NULL AS EDIT_YN
              FROM (SELECT DIVISION_ID
                         , FROM_SITE
                         , PRODUCT_LEVEL1
                         , ITEM_ID
                         , YYYYMMDD
                         , CONFIRM_DAY
                         , CASE WHEN MAX(KEY_NULL) = 1 THEN 0
                                ELSE SUM(SUM(NET_QTY)) OVER (PARTITION BY DIVISION_ID, FROM_SITE, ITEM_ID ORDER BY YYYYMMDD)
                                   - SUM(SUM(NET_QTY)) OVER (PARTITION BY DIVISION_ID, FROM_SITE, ITEM_ID, YYYYMMDD)
                           END AS NET_QTY
                      FROM (SELECT DIVISION_ID
                                 , FROM_SITE
                                 , PRODUCT_LEVEL1
                                 , ITEM_ID
                                 , YYYYMMDD
                                 , CONFIRM_DAY
                                 , CASE WHEN %(K)s THEN 1 ELSE 0 END AS KEY_NULL
                                 , CASE WHEN %(K)s THEN 0
                                        WHEN YYYYMMDD >= P_PLAN_START_YYYYMMDD
                                        THEN CASE WHEN MEASURE = 'SHIP_PLAN' THEN -1 * NVL(QTY, 0)
                                                  WHEN MEASURE = 'INTN_MOVEMENT' THEN -1 * NVL(QTY, 0)
                                                  WHEN MEASURE = 'PROD_PLAN' THEN NVL(QTY, 0)
                                                  ELSE 0
                                             END
                                        ELSE 0
                                   END AS NET_QTY
                              FROM GT_0060_RESULT)
                     GROUP BY DIVISION_ID, FROM_SITE, PRODUCT_LEVEL1, ITEM_ID, YYYYMMDD, CONFIRM_DAY) IA""" % {'K': KEYNULL}
N2 = """                 , IA.NET_QTY AS QTY   /* [E20261209-SSP0060RUN] 당일까지 누적, 행마다 다시 읽지 않음 */
                 , NULL AS EDIT_YN
              FROM (SELECT DIVISION_ID
                         , FROM_SITE
                         , PRODUCT_LEVEL1
                         , ITEM_ID
                         , TO_SITE
                         , TRANSPORT_MODE
                         , INCOTERMS
                         , FCST_TYPE
                         , YYYYMMDD
                         , CONFIRM_DAY
                         , CASE WHEN MAX(KEY_NULL) = 1 THEN 0
                                ELSE SUM(SUM(NET_QTY)) OVER (PARTITION BY DIVISION_ID, FROM_SITE, ITEM_ID ORDER BY YYYYMMDD)
                           END AS NET_QTY
                      FROM (SELECT DIVISION_ID
                                 , FROM_SITE
                                 , PRODUCT_LEVEL1
                                 , ITEM_ID
                                 , TO_SITE
                                 , TRANSPORT_MODE
                                 , INCOTERMS
                                 , FCST_TYPE
                                 , YYYYMMDD
                                 , CONFIRM_DAY
                                 , CASE WHEN %(K)s THEN 1 ELSE 0 END AS KEY_NULL
                                 , CASE WHEN %(K)s THEN 0
                                        WHEN YYYYMMDD >= P_PLAN_START_YYYYMMDD
                                        THEN CASE WHEN MEASURE = 'SHIP_PLAN' THEN -1 * NVL(QTY, 0)
                                                  WHEN MEASURE = 'SHIP_AVAL' THEN NVL(QTY, 0)
                                                  ELSE 0
                                             END
                                        ELSE 0
                                   END AS NET_QTY
                              FROM GT_0060_RESULT)
                     GROUP BY DIVISION_ID, FROM_SITE, PRODUCT_LEVEL1, ITEM_ID
                            , TO_SITE, TRANSPORT_MODE, INCOTERMS, FCST_TYPE
                            , YYYYMMDD, CONFIRM_DAY) IA;""" % {'K': KEYNULL}
assert src.count(O1) == 1 and src.count(O2) == 1
tobe = src.replace(O1, N1).replace(O2, N2)
(H / 'PKG_SSP0060.BODY.TOBE.sql').write_text(tobe, encoding='utf-8', newline='')
spec = (H / 'PKG_SSP0060.SPEC.ASIS.sql').read_text(encoding='utf-8')
(H / 'PT_SPEC.sql').write_text('CREATE OR REPLACE ' + spec.replace('PKG_SSP0060', 'PKG_SSP0060_PT'), encoding='utf-8')
(H / 'PT_BODY.sql').write_text('CREATE OR REPLACE ' + tobe.replace('PKG_SSP0060', 'PKG_SSP0060_PT'), encoding='utf-8')
print('ASIS lines', src.count('\n'), 'TOBE lines', tobe.count('\n'), 'PKG_SSP0060 refs in body', src.count('PKG_SSP0060'))

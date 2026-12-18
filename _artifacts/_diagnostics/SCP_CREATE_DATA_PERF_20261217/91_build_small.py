# -*- coding: utf-8 -*-
"""PR_SCP_ANL_PSI_GLOBAL_SMALL 개선본 생성(파일만 씀, DB 적용 없음)
  python 91_build_small.py            src/PR_SCP_ANL_PSI_GLOBAL_SMALL.TOBE.sql 생성
교체 목록 R = [(원문, 바꿀 글)] 은 60_gen_all.py 가 클라우드 패치 생성에 다시 씀
  S1 620행 Cell BOM : SCM_MODEL_COMP_TEMP 전체 읽기 → Parent 품목 기준 IDX2(DIVISION_ID, PARENT_ITEM_ID) 색인 경로
  S2 2124행 재고일수 : GT_APGS_TBL_DIO 부등호 자기 조인 → 정렬 한 번(OUT_QTY_SUM 이 일자 순으로 줄지 않음)
  S3 2253행 ATTRIBUTE9 MERGE 삭제 → 2317행 INSERT 에서 바깥 조인으로 계산
  S4 2292, 2296, 2312행 ATTRIBUTE10 UPDATE 3개 삭제 → 2317행 INSERT CASE 로 계산
  S6 1580행 FROM_BOH_QTY UPDATE : GT 행마다 GT_APGS_BOH 재조회 → 해시 조인 MERGE 1번
  S7 1137행 WH_IN(활성화 후 공정 Cell 수요) INSERT : PSI_PRODUCTION 먼저 읽고 IA 해시 조인(동적 표본 0 대비)
  S5 1840행 TRANSPORT_MODE_LINE MERGE : 뷰 먼저 읽고 해시 조인(동적 표본 0 에서 행마다 뷰 재실행 방지)
"""
import pathlib
H = pathlib.Path(__file__).resolve().parent
NAME = 'PR_SCP_ANL_PSI_GLOBAL_SMALL'

# ---------------------------------------------------------------- S1
S1_OLD = """        SELECT A.COMPANY_ID
             , A.PLANT_ID
             , A.MODEL_ID
             , A.PARENT_ITEM_ID
             , A.CHILD_ITEM_ID
"""
S1_NEW = """        /* [E20261217-GSMALL] 2026.12.17 속도 개선 : SCM_MODEL_COMP_TEMP 전체 읽기 대신 Parent 품목 기준 색인(DIVISION_ID, PARENT_ITEM_ID) 경로 */
        SELECT /*+ LEADING(C A B) USE_NL(A) INDEX(A (DIVISION_ID PARENT_ITEM_ID)) USE_HASH(B) */
               A.COMPANY_ID
             , A.PLANT_ID
             , A.MODEL_ID
             , A.PARENT_ITEM_ID
             , A.CHILD_ITEM_ID
"""

# ---------------------------------------------------------------- S2
S2_OLD = """        SELECT /*+ LEADING(A X) USE_HASH(X) */
               V_DIVISION_ID                AS DIVISION_ID
             , A.YYYYMMDD
             , A.FROM_SITE
             , A.ITEM_ID
             , A.CELL_ITEM_ID
             , A.FROM_BOH_QTY
             , A.TO_BOH_QTY
             , A.OUT_QTY
             , A.EOH_QTY
             , A.OUT_QTY_SUM
               /* --                        ,(A.OUT_QTY_SUM  + A.EOH_QTY ) */
             , MIN(X.YYYYMMDD)              AS INV_YYYYMMDD
             , (CASE WHEN A.EOH_QTY = 0.0 AND A.FORMATION_QTY = 0.0 THEN 0.0
                     ELSE NVL((TO_DATE(MIN(X.YYYYMMDD), 'YYYYMMDD')
                               - TO_DATE(A.YYYYMMDD, 'YYYYMMDD')), 999)
                END)                        AS DD
          FROM GT_APGS_TBL_DIO A
             , GT_APGS_TBL_DIO X
         WHERE X.FROM_SITE(+)    = A.FROM_SITE
           AND X.ITEM_ID(+)      = A.ITEM_ID
           AND X.CELL_ITEM_ID(+) = A.CELL_ITEM_ID
           AND X.YYYYMMDD(+)     > A.YYYYMMDD
           AND (A.OUT_QTY_SUM + A.EOH_QTY + A.FORMATION_QTY) <= X.OUT_QTY_SUM(+)
         GROUP BY A.ROWID
                , A.YYYYMMDD
                , A.FROM_SITE
                , A.ITEM_ID
                , A.CELL_ITEM_ID
                , A.FROM_BOH_QTY
                , A.TO_BOH_QTY
                , A.OUT_QTY
                , A.FORMATION_QTY
                , A.EOH_QTY
                , A.OUT_QTY_SUM;
"""
S2_NEW = """        /* [E20261217-GSMALL] 2026.12.17 속도 개선 : 부등호 자기 조인 → 정렬 한 번
           OUT_QTY_SUM = 0 미만을 0 으로 바꾼 OUT_QTY 누적합(9.2) → 같은 FROM_SITE, ITEM_ID, CELL_ITEM_ID 안에서 일자 순으로 줄지 않음
           FIRST_YYYYMMDD = OUT_QTY_SUM >= 기준값(A.OUT_QTY_SUM + A.EOH_QTY + A.FORMATION_QTY) 인 첫 일자
           답 = FIRST_YYYYMMDD 가 A 일자 뒤면 그 일자, 아니면 A 다음 일자(누적합이 줄지 않으므로 다음 일자도 조건 만족) */
        SELECT V_DIVISION_ID                AS DIVISION_ID
             , W.YYYYMMDD
             , W.FROM_SITE
             , W.ITEM_ID
             , W.CELL_ITEM_ID
             , W.FROM_BOH_QTY
             , W.TO_BOH_QTY
             , W.OUT_QTY
             , W.EOH_QTY
             , W.OUT_QTY_SUM
             , W.INV_YYYYMMDD
             , (CASE WHEN W.EOH_QTY = 0.0 AND W.FORMATION_QTY = 0.0 THEN 0.0
                     ELSE NVL((TO_DATE(W.INV_YYYYMMDD, 'YYYYMMDD')
                               - TO_DATE(W.YYYYMMDD, 'YYYYMMDD')), 999)
                END)                        AS DD
          FROM (
                SELECT V.YYYYMMDD
                     , V.FROM_SITE
                     , V.ITEM_ID
                     , V.CELL_ITEM_ID
                     , V.FROM_BOH_QTY
                     , V.TO_BOH_QTY
                     , V.OUT_QTY
                     , V.FORMATION_QTY
                     , V.EOH_QTY
                     , V.OUT_QTY_SUM
                     , (CASE WHEN V.FIRST_YYYYMMDD IS NULL
                               OR V.YYYYMMDD       IS NULL       THEN NULL
                             WHEN V.FIRST_YYYYMMDD > V.YYYYMMDD  THEN V.FIRST_YYYYMMDD
                             ELSE V.NEXT_YYYYMMDD
                        END)                AS INV_YYYYMMDD
                  FROM (
                        SELECT U.CMP_KIND
                             , U.YYYYMMDD
                             , U.FROM_SITE
                             , U.ITEM_ID
                             , U.CELL_ITEM_ID
                             , U.FROM_BOH_QTY
                             , U.TO_BOH_QTY
                             , U.OUT_QTY
                             , U.FORMATION_QTY
                             , U.EOH_QTY
                             , U.OUT_QTY_SUM
                             , U.NEXT_YYYYMMDD
                             , MIN(U.X_YYYYMMDD) OVER (PARTITION BY U.FROM_SITE, U.ITEM_ID, U.CELL_ITEM_ID
                                                           ORDER BY U.CMP_QTY DESC, U.CMP_KIND DESC, U.X_YYYYMMDD DESC
                                                           ROWS UNBOUNDED PRECEDING) AS FIRST_YYYYMMDD
                          FROM (
                                SELECT 0                        AS CMP_KIND
                                     , A.YYYYMMDD
                                     , A.FROM_SITE
                                     , A.ITEM_ID
                                     , A.CELL_ITEM_ID
                                     , A.FROM_BOH_QTY
                                     , A.TO_BOH_QTY
                                     , A.OUT_QTY
                                     , A.FORMATION_QTY
                                     , A.EOH_QTY
                                     , A.OUT_QTY_SUM
                                     , (A.OUT_QTY_SUM + A.EOH_QTY + A.FORMATION_QTY) AS CMP_QTY
                                     , CAST(NULL AS VARCHAR2(32)) AS X_YYYYMMDD
                                     , LEAD(A.YYYYMMDD) OVER (PARTITION BY A.FROM_SITE, A.ITEM_ID, A.CELL_ITEM_ID ORDER BY A.YYYYMMDD) AS NEXT_YYYYMMDD
                                  FROM GT_APGS_TBL_DIO A
                                UNION ALL
                                SELECT 1                        AS CMP_KIND
                                     , NULL
                                     , X.FROM_SITE
                                     , X.ITEM_ID
                                     , X.CELL_ITEM_ID
                                     , NULL
                                     , NULL
                                     , NULL
                                     , NULL
                                     , NULL
                                     , NULL
                                     , X.OUT_QTY_SUM           AS CMP_QTY
                                     , X.YYYYMMDD              AS X_YYYYMMDD
                                     , NULL
                                  FROM GT_APGS_TBL_DIO X
                                 WHERE X.OUT_QTY_SUM  IS NOT NULL
                                   AND X.FROM_SITE    IS NOT NULL
                                   AND X.ITEM_ID      IS NOT NULL
                                   AND X.CELL_ITEM_ID IS NOT NULL
                                   AND X.YYYYMMDD     IS NOT NULL
                               ) U
                       ) V
                 WHERE V.CMP_KIND = 0
               ) W;
"""

# ---------------------------------------------------------------- S3
S3_OLD = """        MERGE /*+ OPT_PARAM('_optimizer_use_feedback' 'false') USE_HASH(X) */
         INTO GT_APGS_PSI_GLOBAL_SMALL X
        USING (SELECT DM.DIVISION_ID
                    , Y.ITEM_ID
                    , MIN(SUBSTR(Y.FLOW_ID, 1, 5)) AS FLOW5
                 FROM SCM_MST_DIVISION   DM  /* -- 2023.03.29 HM JV 가상 사업부 추가 대응 */
                    , SCP_MST_FINAL_ITEM Y
                WHERE Y.DIVISION_ID  = CASE WHEN DM.ATTRIBUTE3 = 'EE'  /* -- 2023.03.29 HM JV 가상 사업부 추가 대응 */
                                            THEN Y.DIVISION_ID
                                            ELSE DM.DIVISION_ID
                                       END
                  AND DM.VALID_YN    = 'Y'
                GROUP BY DM.DIVISION_ID
                       , Y.ITEM_ID
              ) S
           ON (    X.DIVISION_ID = S.DIVISION_ID
               AND X.ITEM_ID     = S.ITEM_ID)
         WHEN MATCHED THEN
              UPDATE
                 SET X.ATTRIBUTE9 = S.FLOW5;
"""
S3_NEW = """        /* [E20261217-GSMALL] 2026.12.17 속도 개선 : ATTRIBUTE9 = FLOW_ID 앞 5자리 MERGE 는 아래 GT_APGS_PSI_GLOBAL_SMALL2 입력에서 바깥 조인으로 계산 */
"""

# ---------------------------------------------------------------- S4
S4A_OLD = """        /* PACK */
        UPDATE GT_APGS_PSI_GLOBAL_SMALL
           SET ATTRIBUTE10 = '1'
         WHERE OPERATION_GROUP = 'P';
        /* CELL */
        UPDATE GT_APGS_PSI_GLOBAL_SMALL
           SET ATTRIBUTE10 = '3'
         WHERE OPERATION_GROUP = 'A';
"""
S4A_NEW = """        /* [E20261217-GSMALL] 2026.12.17 속도 개선 : PACK '1', CELL '3', PACK SITE CELL 재고 '2' UPDATE 는 아래 GT_APGS_PSI_GLOBAL_SMALL2 입력 CASE 로 계산 */
"""
S4B_OLD = """        /* PACK SITE CELL 재고인 경우 일경우 */
        UPDATE GT_APGS_PSI_GLOBAL_SMALL
           SET ATTRIBUTE10 = '2'
         WHERE OPERATION_GROUP = 'A'
           AND ATTRIBUTE1      = 'CELL';
"""
S4B_NEW = """        /* [E20261217-GSMALL] 2026.12.17 속도 개선 : PACK SITE CELL 재고 ATTRIBUTE10 '2' UPDATE 도 아래 입력 CASE 로 계산 */
"""

S34_OLD = """        SELECT DIVISION_ID
             , PLAN_START_YYYYMMDD
             , PLAN_TYPE
             , SEQ
             , OPERATION_GROUP
             , ITEM_ID
             , CELL_ITEM_ID
             , TO_SITE
             , TO_BOH_QTY
             , INCOTERMS
             , FROM_SITE
             , FROM_BOH_QTY
             , BOD_ID
             , TRANSPORT_MODE_LINE
             , MEASURE
             , YYYYMMDD
             , QTY
             , ATTRIBUTE1
             , ATTRIBUTE2
             , ATTRIBUTE3  /* -- 2023.07.28 활성화코드 분리 대응 */
             , ATTRIBUTE4  /* -- 2025.06.26 KIMCD PJ2024A332 독립적 Planning 체계 및 Master Validation UI 구축. cell item class name 추가 */
             , ATTRIBUTE9
             , (CASE WHEN OPERATION_GROUP = 'P'                            THEN '1'
                     WHEN OPERATION_GROUP = 'A' AND ATTRIBUTE1  = 'CELL'   THEN '2'
                     WHEN OPERATION_GROUP = 'A' AND ATTRIBUTE1 <> 'CELL'   THEN '3'
                     ELSE ATTRIBUTE10
                END)                        AS ATTRIBUTE10
          FROM GT_APGS_PSI_GLOBAL_SMALL;
"""
S34_NEW = """        /* [E20261217-GSMALL] 2026.12.17 속도 개선 : ATTRIBUTE9, ATTRIBUTE10 을 UPDATE 없이 여기서 계산
           ATTRIBUTE9  = OSP 현장(SCM_MST_SITE.OSP_YN = 'Y') 행은 위 UPDATE 값, 그 밖은 FLOW_ID 앞 5자리(대응 품목 없으면 원래 값)
           ATTRIBUTE10 = P '1', A 이면서 ATTRIBUTE1 'CELL' '2', 그 밖의 A '3'(ATTRIBUTE1 NULL 포함), 나머지 원래 값 */
        SELECT /*+ LEADING(G) USE_HASH(S) USE_HASH(O) */
               G.DIVISION_ID
             , G.PLAN_START_YYYYMMDD
             , G.PLAN_TYPE
             , G.SEQ
             , G.OPERATION_GROUP
             , G.ITEM_ID
             , G.CELL_ITEM_ID
             , G.TO_SITE
             , G.TO_BOH_QTY
             , G.INCOTERMS
             , G.FROM_SITE
             , G.FROM_BOH_QTY
             , G.BOD_ID
             , G.TRANSPORT_MODE_LINE
             , G.MEASURE
             , G.YYYYMMDD
             , G.QTY
             , G.ATTRIBUTE1
             , G.ATTRIBUTE2
             , G.ATTRIBUTE3  /* -- 2023.07.28 활성화코드 분리 대응 */
             , G.ATTRIBUTE4  /* -- 2025.06.26 KIMCD PJ2024A332 독립적 Planning 체계 및 Master Validation UI 구축. cell item class name 추가 */
             , (CASE WHEN O.DIVISION_ID IS NOT NULL THEN G.ATTRIBUTE9
                     WHEN S.ITEM_ID     IS NOT NULL THEN S.FLOW5
                     ELSE G.ATTRIBUTE9
                END)                        AS ATTRIBUTE9
             , (CASE WHEN G.OPERATION_GROUP = 'P'                          THEN '1'
                     WHEN G.OPERATION_GROUP = 'A' AND G.ATTRIBUTE1 = 'CELL' THEN '2'
                     WHEN G.OPERATION_GROUP = 'A'                          THEN '3'
                     ELSE G.ATTRIBUTE10
                END)                        AS ATTRIBUTE10
          FROM GT_APGS_PSI_GLOBAL_SMALL G
          LEFT OUTER JOIN (SELECT DM.DIVISION_ID
                                , Y.ITEM_ID
                                , MIN(SUBSTR(Y.FLOW_ID, 1, 5)) AS FLOW5
                             FROM SCM_MST_DIVISION   DM  /* -- 2023.03.29 HM JV 가상 사업부 추가 대응 */
                                , SCP_MST_FINAL_ITEM Y
                            WHERE Y.DIVISION_ID  = CASE WHEN DM.ATTRIBUTE3 = 'EE'  /* -- 2023.03.29 HM JV 가상 사업부 추가 대응 */
                                                        THEN Y.DIVISION_ID
                                                        ELSE DM.DIVISION_ID
                                                   END
                              AND DM.VALID_YN    = 'Y'
                            GROUP BY DM.DIVISION_ID
                                   , Y.ITEM_ID
                          ) S
            ON S.DIVISION_ID = G.DIVISION_ID
           AND S.ITEM_ID     = G.ITEM_ID
          LEFT OUTER JOIN (SELECT DISTINCT
                                  Y2.DIVISION_ID
                                , Y2.SCM_SITE_ID
                             FROM SCM_MST_SITE Y2
                            WHERE Y2.OSP_YN = 'Y'
                          ) O
            ON O.DIVISION_ID = G.DIVISION_ID
           AND O.SCM_SITE_ID = G.FROM_SITE;
"""

# ---------------------------------------------------------------- S5
S5_OLD = """        MERGE /*+ OPT_PARAM('_optimizer_use_feedback' 'false') USE_HASH(X) */
         INTO GT_APGS_PSI_GLOBAL_SMALL X
        USING (SELECT DIVISION_ID
                    , BOD_ID
                    , FROM_SITE
                    , MIN(TRANSPORT_MODE) AS TRANSPORT_MODE
"""
S5_NEW = """        /* [E20261217-GSMALL] 2026.12.17 속도 개선 : 동적 표본 0 환경에서 GT 행 수를 적게 잡아 SCP_MST_BOD_N_V 를 GT 행마다 다시 읽음 → 뷰 먼저 읽고 해시 조인 */
        MERGE /*+ OPT_PARAM('_optimizer_use_feedback' 'false') LEADING(Y X) USE_HASH(X) NO_PUSH_PRED(Y) */
         INTO GT_APGS_PSI_GLOBAL_SMALL X
        USING (SELECT DIVISION_ID
                    , BOD_ID
                    , FROM_SITE
                    , MIN(TRANSPORT_MODE) AS TRANSPORT_MODE
"""

# ---------------------------------------------------------------- S6
S6_OLD = """        UPDATE GT_APGS_PSI_GLOBAL_SMALL X
           SET X.FROM_BOH_QTY = NVL((SELECT BOH.PSI_BOH_QTY
                                       FROM GT_APGS_BOH BOH
                                      WHERE X.DIVISION_ID         = BOH.DIVISION_ID
                                        AND X.PLAN_START_YYYYMMDD = BOH.PLAN_START_YYYYMMDD
                                        AND X.PLAN_TYPE           = BOH.PLAN_TYPE
                                        AND X.SEQ                 = BOH.SEQ
                                        AND X.FROM_SITE           = BOH.SITE_ID
                                        AND X.ITEM_ID             = BOH.ITEM_ID
                                        AND ROWNUM                = 1), 0);
"""
S6_NEW = """        /* [E20261217-GSMALL] 2026.12.17 속도 개선 : GT 행마다 GT_APGS_BOH 를 다시 읽던 UPDATE → 해시 조인 1번
           대응 없는 행 0, 대응 행이 여럿이면 원문 ROWNUM = 1 과 같이 먼저 입력된 행(ROWID 가 가장 작은 행) */
        MERGE /*+ OPT_PARAM('_optimizer_use_feedback' 'false') */
         INTO GT_APGS_PSI_GLOBAL_SMALL X
        USING (SELECT /*+ LEADING(G B) USE_HASH(B) */
                      G.ROWID                      AS RID
                    , NVL(B.PSI_BOH_QTY, 0)        AS FROM_BOH_QTY
                 FROM GT_APGS_PSI_GLOBAL_SMALL G
                 LEFT OUTER JOIN (SELECT BOH.DIVISION_ID
                                       , BOH.PLAN_START_YYYYMMDD
                                       , BOH.PLAN_TYPE
                                       , BOH.SEQ
                                       , BOH.SITE_ID
                                       , BOH.ITEM_ID
                                       , MIN(BOH.PSI_BOH_QTY) KEEP (DENSE_RANK FIRST ORDER BY BOH.ROWID) AS PSI_BOH_QTY
                                    FROM GT_APGS_BOH BOH
                                   GROUP BY BOH.DIVISION_ID
                                          , BOH.PLAN_START_YYYYMMDD
                                          , BOH.PLAN_TYPE
                                          , BOH.SEQ
                                          , BOH.SITE_ID
                                          , BOH.ITEM_ID
                                 ) B
                   ON B.DIVISION_ID         = G.DIVISION_ID
                  AND B.PLAN_START_YYYYMMDD = G.PLAN_START_YYYYMMDD
                  AND B.PLAN_TYPE           = G.PLAN_TYPE
                  AND B.SEQ                 = G.SEQ
                  AND B.SITE_ID             = G.FROM_SITE
                  AND B.ITEM_ID             = G.ITEM_ID
              ) S
           ON (X.ROWID = S.RID)
         WHEN MATCHED THEN
              UPDATE
                 SET X.FROM_BOH_QTY = S.FROM_BOH_QTY;
"""

# ---------------------------------------------------------------- S7
S7_OLD = """        SELECT A.DIVISION_ID
             , A.PLAN_START_YYYYMMDD
             , A.PLAN_TYPE
             , A.SEQ
             , A.OPERATION_GROUP
             , IA.CHILD_ITEM_ID             AS ITEM_ID
"""
S7_NEW = """        /* [E20261217-GSMALL] 2026.12.17 속도 개선 : 동적 표본 0 에서 IA 를 1행으로 잡아 IA 행마다 SCP_ANL_PSI_PRODUCTION 계획 범위를 다시 읽음 → PSI_PRODUCTION 먼저 읽고 IA 와 해시 조인 */
        SELECT /*+ LEADING(A FS IA) USE_NL(FS) NO_MERGE(IA) USE_HASH(IA) */
               A.DIVISION_ID
             , A.PLAN_START_YYYYMMDD
             , A.PLAN_TYPE
             , A.SEQ
             , A.OPERATION_GROUP
             , IA.CHILD_ITEM_ID             AS ITEM_ID
"""

R = [(S1_OLD, S1_NEW), (S2_OLD, S2_NEW), (S3_OLD, S3_NEW), (S4A_OLD, S4A_NEW), (S4B_OLD, S4B_NEW), (S34_OLD, S34_NEW), (S5_OLD, S5_NEW), (S6_OLD, S6_NEW), (S7_OLD, S7_NEW)]

if __name__ == '__main__':
    src = (H / 'src' / f'{NAME}.ASIS.sql').read_text(encoding='utf-8')
    for o, n in R:
        k = src.count(o)
        assert k == 1, (k, o[:80])
        src = src.replace(o, n)
    out = H / 'src' / f'{NAME}.TOBE.sql'
    out.write_text(src, encoding='utf-8', newline='')
    print('TOBE', out.name, 'lines', src.count('\n') + 1, 'chars', len(src), 'replacements', len(R))

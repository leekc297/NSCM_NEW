# -*- coding: utf-8 -*-
"""PR_SCP_ANL_RTF_SIMULATION_FIXED TOBE 생성(ASIS 원문 위 치환, 치환마다 1곳 일치 확인).
  E20261215-DS2     본문 첫 줄 세션 동적 표본 2 (GTT 행 수 추정, 클라우드 0 대비)
  E20261215-GSTMRG  5절 그룹 상태 갱신 UPDATE 2개 → MERGE (같은 키, 같은 식)
  E20261215-FGDEL   7절 분할 삭제 반복 3곳(FG 4 measure, FG MKT_FCST, RTF_SIM_TRANS) → 1문장 삭제
                    (반복 사이 COMMIT 없음. 같은 트랜잭션에서 같은 행 삭제, 건수 변수 같음)
  E20261215-ORGPRN  끝 ORIGIN_FROM/TO UPDATE 에 파티션 키 조건 추가
사용: python 30_build_rtf_tobe.py <ASIS> <TOBE> [ds2|gst|fgdel|orgprn ...]  (안 주면 전부)
"""
import sys

ASIS, TOBE = sys.argv[1], sys.argv[2]
want = set(sys.argv[3:]) or {'ds2', 'gst', 'fgdel', 'orgprn'}
s = open(ASIS, encoding='utf-8').read()

R = []

# ---- DS2
R.append(('ds2',
"""    V_USER           VARCHAR2(100 CHAR);
BEGIN
""",
"""    V_USER           VARCHAR2(100 CHAR);
BEGIN
    /* [E20261215-DS2] 임시 테이블(통계 없음) 행 수 추정용. 클라우드 optimizer_dynamic_sampling 0 대비(2026-08-06 상시 지시) */
    EXECUTE IMMEDIATE 'ALTER SESSION SET optimizer_dynamic_sampling = 2';
"""))

# ---- G_ST UPDATE → MERGE (tier 1: EOH, tier 2: EOH2)
for col in ('EOH', 'EOH2'):
    old = """            UPDATE  GT_RTFS_G_ST ST
               SET  (ST.CUM_RTF, ST.UNMET, ST.%s) =
                    (SELECT  ST.CUM_RTF + T.OWN_RTF + T.DONATED
                           , T.NEED     - T.OWN_RTF - T.RECEIVED
                           , T.AVAIL    - T.OWN_RTF - T.DONATED
                       FROM  GT_RTFS_GT4 T
                      WHERE  T.PROJECT_CODE = ST.PROJECT_CODE AND T.ITEM_ID = ST.ITEM_ID AND T.TO_SITE = ST.TO_SITE)
             WHERE  EXISTS (SELECT 1 FROM GT_RTFS_GT4 T
                             WHERE T.PROJECT_CODE = ST.PROJECT_CODE AND T.ITEM_ID = ST.ITEM_ID AND T.TO_SITE = ST.TO_SITE);
""" % col
    new = """            /* [E20261215-GSTMRG] 행마다 GT4 를 다시 읽던 상관 UPDATE 를 MERGE 1번 조인으로 바꿈(키, 식 같음) */
            MERGE INTO GT_RTFS_G_ST ST
            USING (SELECT  PROJECT_CODE, ITEM_ID, TO_SITE, OWN_RTF, DONATED, RECEIVED, NEED, AVAIL
                     FROM  GT_RTFS_GT4) T
               ON (T.PROJECT_CODE = ST.PROJECT_CODE AND T.ITEM_ID = ST.ITEM_ID AND T.TO_SITE = ST.TO_SITE)
            WHEN MATCHED THEN UPDATE
               SET  ST.CUM_RTF = ST.CUM_RTF + T.OWN_RTF + T.DONATED
                 ,  ST.UNMET   = T.NEED     - T.OWN_RTF - T.RECEIVED
                 ,  ST.%s%s = T.AVAIL    - T.OWN_RTF - T.DONATED;
""" % (col, ' ' * (7 - len(col)))
    R.append(('gst', old, new))

# ---- 분할 삭제 → 1문장
R.append(('fgdel',
"""    N_BATCH := 1;
    WHILE N_BATCH > 0
    LOOP
        DELETE  FROM SCP_ANL_SHIPMENT_PLAN_FG
         WHERE  PLAN_START_YYYYMMDD = P_PLAN_START_YYYYMMDD AND PLAN_TYPE = P_PLAN_TYPE
           AND  PLAN_START_YYYYMMDD_DATE = TO_DATE(P_PLAN_START_YYYYMMDD, 'YYYYMMDD')   -- 파티션 프루닝
           AND  SEQ = P_SEQ AND DIVISION_ID = P_DIVISION_ID
           AND  MEASURE IN ('ALLOCATION', 'BALANCE', 'WH_IN', 'WH_IN_BALANCE')
           AND  (P_PROJECT_CODE IS NULL OR PROJECT_CODE = P_PROJECT_CODE)
           AND  ROWNUM <= 4000;
        -------------------------------------------------------------------
        N_BATCH := SQL%ROWCOUNT; N_DELETED := N_DELETED + N_BATCH;
    END LOOP;
""",
"""    /* [E20261215-FGDEL] 4000행씩 반복 삭제는 반복 사이 COMMIT 이 없어 잠금을 줄이지 못하고,
       반복마다 같은 색인 구간을 처음부터 다시 읽음. 같은 조건 1문장 삭제로 바꿈(삭제 행, 건수 같음) */
    DELETE  FROM SCP_ANL_SHIPMENT_PLAN_FG
     WHERE  PLAN_START_YYYYMMDD = P_PLAN_START_YYYYMMDD AND PLAN_TYPE = P_PLAN_TYPE
       AND  PLAN_START_YYYYMMDD_DATE = TO_DATE(P_PLAN_START_YYYYMMDD, 'YYYYMMDD')   -- 파티션 프루닝
       AND  SEQ = P_SEQ AND DIVISION_ID = P_DIVISION_ID
       AND  MEASURE IN ('ALLOCATION', 'BALANCE', 'WH_IN', 'WH_IN_BALANCE')
       AND  (P_PROJECT_CODE IS NULL OR PROJECT_CODE = P_PROJECT_CODE);
    N_DELETED := N_DELETED + SQL%ROWCOUNT;
"""))
R.append(('fgdel',
"""        N_BATCH := 1;
        WHILE N_BATCH > 0
        LOOP
            DELETE  FROM SCP_ANL_SHIPMENT_PLAN_FG
             WHERE  PLAN_START_YYYYMMDD = P_PLAN_START_YYYYMMDD AND PLAN_TYPE = P_PLAN_TYPE
               AND  PLAN_START_YYYYMMDD_DATE = TO_DATE(P_PLAN_START_YYYYMMDD, 'YYYYMMDD')   -- 파티션 프루닝
               AND  SEQ = P_SEQ AND DIVISION_ID = P_DIVISION_ID
               AND  MEASURE = 'MKT_FCST'
               AND  (P_PROJECT_CODE IS NULL OR PROJECT_CODE = P_PROJECT_CODE)
               AND  ROWNUM <= 4000;
            N_BATCH := SQL%ROWCOUNT; N_DEL_FCST := N_DEL_FCST + N_BATCH;
        END LOOP;
""",
"""        /* [E20261215-FGDEL] 1문장 삭제 */
        DELETE  FROM SCP_ANL_SHIPMENT_PLAN_FG
         WHERE  PLAN_START_YYYYMMDD = P_PLAN_START_YYYYMMDD AND PLAN_TYPE = P_PLAN_TYPE
           AND  PLAN_START_YYYYMMDD_DATE = TO_DATE(P_PLAN_START_YYYYMMDD, 'YYYYMMDD')   -- 파티션 프루닝
           AND  SEQ = P_SEQ AND DIVISION_ID = P_DIVISION_ID
           AND  MEASURE = 'MKT_FCST'
           AND  (P_PROJECT_CODE IS NULL OR PROJECT_CODE = P_PROJECT_CODE);
        N_DEL_FCST := N_DEL_FCST + SQL%ROWCOUNT;
"""))
R.append(('fgdel',
"""    N_BATCH := 1;
    WHILE N_BATCH > 0
    LOOP
        DELETE  FROM SCP_ANL_RTF_SIM_TRANS
         WHERE  PLAN_START_YYYYMMDD = P_PLAN_START_YYYYMMDD AND PLAN_TYPE = P_PLAN_TYPE
           AND  SEQ = P_SEQ AND DIVISION_ID = P_DIVISION_ID
           AND  (P_PROJECT_CODE IS NULL OR PROJECT_CODE = P_PROJECT_CODE)
           AND  ROWNUM <= 4000;
        N_BATCH := SQL%ROWCOUNT; N_DEL_TR := N_DEL_TR + N_BATCH;
    END LOOP;
""",
"""    /* [E20261215-FGDEL] 1문장 삭제 */
    DELETE  FROM SCP_ANL_RTF_SIM_TRANS
     WHERE  PLAN_START_YYYYMMDD = P_PLAN_START_YYYYMMDD AND PLAN_TYPE = P_PLAN_TYPE
       AND  SEQ = P_SEQ AND DIVISION_ID = P_DIVISION_ID
       AND  (P_PROJECT_CODE IS NULL OR PROJECT_CODE = P_PROJECT_CODE);
    N_DEL_TR := N_DEL_TR + SQL%ROWCOUNT;
"""))

# ---- ORIGIN UPDATE 파티션 키
R.append(('orgprn',
"""     WHERE DIVISION_ID         = P_DIVISION_ID
--       AND DIVISION_ID         <> 'EE'
       AND PLAN_START_YYYYMMDD = P_PLAN_START_YYYYMMDD
""",
"""     WHERE DIVISION_ID         = P_DIVISION_ID
--       AND DIVISION_ID         <> 'EE'
       AND PLAN_START_YYYYMMDD = P_PLAN_START_YYYYMMDD
       AND PLAN_START_YYYYMMDD_DATE = TO_DATE(P_PLAN_START_YYYYMMDD, 'YYYYMMDD')   -- [E20261215-ORGPRN] 파티션 프루닝
"""))

for key, old, new in R:
    if key not in want:
        continue
    n = s.count(old)
    if n != 1:
        sys.exit('치환 실패 %s: 일치 %d곳' % (key, n))
    s = s.replace(old, new)
    print('applied', key)
open(TOBE, 'w', encoding='utf-8', newline='\n').write(s)
print('saved', TOBE, 'lines', s.count('\n') + (0 if s.endswith('\n') else 1))

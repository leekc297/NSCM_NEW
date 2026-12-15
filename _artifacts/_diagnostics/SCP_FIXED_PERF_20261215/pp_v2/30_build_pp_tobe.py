# -*- coding: utf-8 -*-
"""PR_SCP_ANL_PRODUCTION_PLAN_FIXED TOBE 생성(2026-12-15 14:24:31 판 위 치환, 치환마다 1곳 일치 확인).
  E20261215-DS2     본문 첫 줄 세션 동적 표본 2 (GT_PP_* 임시 테이블 행 수 추정, 클라우드 0 대비)
  E20261215-AMDFILL 7. PROD_PLAN_AMEND 빈 날짜 채우기: 품목 단위 묶음(B)을 GT_PP_WORK 에 먼저 담고 달력과 곱함
                    (옵티마이저가 묶기 전 AMEND 행 전부를 달력과 곱해 임시 공간으로 넘치던 계획 차단. 묶는 식, 조건, NOT EXISTS 같음)
사용: python 30_build_pp_tobe.py <ASIS> <TOBE>
"""
import sys

ASIS, TOBE = sys.argv[1], sys.argv[2]
s = open(ASIS, encoding='utf-8').read()
R = []

R.append(('ds2',
"""    V_REF_PLAN_END_YYYYMMDD     VARCHAR2(30 CHAR);
BEGIN
""",
"""    V_REF_PLAN_END_YYYYMMDD     VARCHAR2(30 CHAR);
BEGIN
    /* [E20261215-DS2] 임시 테이블(통계 없음) 행 수 추정용. 클라우드 optimizer_dynamic_sampling 0 대비(2026-08-06 상시 지시) */
    EXECUTE IMMEDIATE 'ALTER SESSION SET optimizer_dynamic_sampling = 2';
"""))

OLD7 = """        /* 7. 'PLAN_PROD_AMEND' MEASURE 빈날짜 채우기 */
        INSERT
          INTO SCP_ANL_PRODUCTION_PLAN
             ( DIVISION_ID
             , PLAN_START_YYYYMMDD
             , PLAN_TYPE
             , SEQ
             , OPERATION_GROUP
             , SCM_SITE_ID
             , ITEM_ID
             , LINE_ID
             , OPERATION_ID
             , MEASURE
             , YYYYMMDD
             , QTY
             , ORIGIN_DIVISION_ID
             , ELECTRODE_TYPE
             , CREATED_BY
             , CREATION_DATE
             , LAST_UPDATED_BY
             , LAST_UPDATE_DATE )
        SELECT SUB.DIVISION_ID
             , SUB.PLAN_START_YYYYMMDD
             , SUB.PLAN_TYPE
             , SUB.SEQ
             , SUB.OPERATION_GROUP
             , SUB.SCM_SITE_ID
             , SUB.ITEM_ID
             , SUB.LINE_ID
             , SUB.OPERATION_ID
             , MS.MEASURE
             , SUB.YYYYMMDD
             , 0 AS QTY
             , SUB.ORIGIN_DIVISION_ID
             , SUB.ELECTRODE_TYPE
             , P_USER_ID
             , SYSDATE
             , P_USER_ID
             , SYSDATE
          FROM ( SELECT DIVISION_ID
                      , PLAN_START_YYYYMMDD
                      , PLAN_TYPE
                      , SEQ
                      , OPERATION_GROUP
                      , SCM_SITE_ID
                      , ITEM_ID
                      , LINE_ID
                      , OPERATION_ID
                      , BASIS_YYYYMMDD AS YYYYMMDD
                      , ORIGIN_DIVISION_ID
                      , ELECTRODE_TYPE
                   FROM ( SELECT BASIS_YYYYMMDD
                            FROM SCM_SYS_CALENDAR_M
                           WHERE BASIS_YYYYMMDD >= P_PLAN_START_YYYYMMDD
                             AND TO_DATE(BASIS_YYYYMMDD, 'YYYYMMDD') <= V_PLAN_END_YYYYMMDD ) A
                      , ( SELECT DIVISION_ID
                               , PLAN_START_YYYYMMDD
                               , PLAN_TYPE
                               , SEQ
                               , OPERATION_GROUP
                               , SCM_SITE_ID
                               , ITEM_ID
                               , LINE_ID AS LINE_ID
                               , OPERATION_ID
                               , MAX(ORIGIN_DIVISION_ID) AS ORIGIN_DIVISION_ID
                               , MAX(ELECTRODE_TYPE)     AS ELECTRODE_TYPE
                            FROM SCP_ANL_PRODUCTION_PLAN X
                           WHERE X.DIVISION_ID         = P_DIVISION_ID
                             AND X.PLAN_START_YYYYMMDD = P_PLAN_START_YYYYMMDD
                             AND X.PLAN_TYPE           = P_PLAN_TYPE
                             AND X.SEQ                 = P_SEQ
                             AND X.MEASURE IN ('PROD_PLAN_AMEND') --, 'PROD_PLAN_ENGINE')
                           GROUP BY DIVISION_ID, PLAN_START_YYYYMMDD, PLAN_TYPE, SEQ, OPERATION_GROUP
                                  , SCM_SITE_ID, ITEM_ID, LINE_ID, OPERATION_ID ) B ) SUB
"""

NEW7 = """        /* 7. 'PLAN_PROD_AMEND' MEASURE 빈날짜 채우기 */
        /* [E20261215-AMDFILL] 품목 단위 묶음(종전 인라인 뷰 B)을 GT_PP_WORK 에 먼저 담음.
           종전 문장은 옵티마이저가 묶기 전 AMEND 행 전부를 달력 전 일자와 곱한 뒤 묶어 임시 공간으로 넘침
           (사내 82 사업부 AMEND 274,597행 x 504일, 531.4초 중 513초). 묶는 식, 조건, 아래 NOT EXISTS 는 같음 */
        DELETE FROM GT_PP_WORK;
        INSERT
          INTO GT_PP_WORK
             ( DIVISION_ID
             , PLAN_START_YYYYMMDD
             , PLAN_TYPE
             , SEQ
             , OPERATION_GROUP
             , SCM_SITE_ID
             , ITEM_ID
             , LINE_ID
             , OPERATION_ID
             , ORIGIN_DIVISION_ID
             , ELECTRODE_TYPE )
        SELECT DIVISION_ID
             , PLAN_START_YYYYMMDD
             , PLAN_TYPE
             , SEQ
             , OPERATION_GROUP
             , SCM_SITE_ID
             , ITEM_ID
             , LINE_ID AS LINE_ID
             , OPERATION_ID
             , MAX(ORIGIN_DIVISION_ID) AS ORIGIN_DIVISION_ID
             , MAX(ELECTRODE_TYPE)     AS ELECTRODE_TYPE
          FROM SCP_ANL_PRODUCTION_PLAN X
         WHERE X.DIVISION_ID         = P_DIVISION_ID
           AND X.PLAN_START_YYYYMMDD = P_PLAN_START_YYYYMMDD
           AND X.PLAN_TYPE           = P_PLAN_TYPE
           AND X.SEQ                 = P_SEQ
           AND X.MEASURE IN ('PROD_PLAN_AMEND') --, 'PROD_PLAN_ENGINE')
         GROUP BY DIVISION_ID, PLAN_START_YYYYMMDD, PLAN_TYPE, SEQ, OPERATION_GROUP
                , SCM_SITE_ID, ITEM_ID, LINE_ID, OPERATION_ID;

        INSERT
          INTO SCP_ANL_PRODUCTION_PLAN
             ( DIVISION_ID
             , PLAN_START_YYYYMMDD
             , PLAN_TYPE
             , SEQ
             , OPERATION_GROUP
             , SCM_SITE_ID
             , ITEM_ID
             , LINE_ID
             , OPERATION_ID
             , MEASURE
             , YYYYMMDD
             , QTY
             , ORIGIN_DIVISION_ID
             , ELECTRODE_TYPE
             , CREATED_BY
             , CREATION_DATE
             , LAST_UPDATED_BY
             , LAST_UPDATE_DATE )
        SELECT SUB.DIVISION_ID
             , SUB.PLAN_START_YYYYMMDD
             , SUB.PLAN_TYPE
             , SUB.SEQ
             , SUB.OPERATION_GROUP
             , SUB.SCM_SITE_ID
             , SUB.ITEM_ID
             , SUB.LINE_ID
             , SUB.OPERATION_ID
             , MS.MEASURE
             , SUB.YYYYMMDD
             , 0 AS QTY
             , SUB.ORIGIN_DIVISION_ID
             , SUB.ELECTRODE_TYPE
             , P_USER_ID
             , SYSDATE
             , P_USER_ID
             , SYSDATE
          FROM ( SELECT B.DIVISION_ID
                      , B.PLAN_START_YYYYMMDD
                      , B.PLAN_TYPE
                      , B.SEQ
                      , B.OPERATION_GROUP
                      , B.SCM_SITE_ID
                      , B.ITEM_ID
                      , B.LINE_ID
                      , B.OPERATION_ID
                      , A.BASIS_YYYYMMDD AS YYYYMMDD
                      , B.ORIGIN_DIVISION_ID
                      , B.ELECTRODE_TYPE
                   FROM ( SELECT BASIS_YYYYMMDD
                            FROM SCM_SYS_CALENDAR_M
                           WHERE BASIS_YYYYMMDD >= P_PLAN_START_YYYYMMDD
                             AND TO_DATE(BASIS_YYYYMMDD, 'YYYYMMDD') <= V_PLAN_END_YYYYMMDD ) A
                      , GT_PP_WORK B ) SUB
"""
R.append(('amdfill', OLD7, NEW7))

for key, old, new in R:
    n = s.count(old)
    if n != 1:
        sys.exit('치환 실패 %s: 일치 %d곳' % (key, n))
    s = s.replace(old, new)
    print('applied', key)
open(TOBE, 'w', encoding='utf-8', newline='\n').write(s)
print('saved', TOBE, 'lines', s.count('\n') + (0 if s.endswith('\n') else 1))

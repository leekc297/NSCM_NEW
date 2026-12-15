import io
s = io.open('PKG_SCP0098.BODY.AFTER6.sql', encoding='utf-8', newline='').read()
def rep(a, b):
    global s
    assert s.count(a) == 1, a[:80]
    s = s.replace(a, b)
calc0 = s.index("V_CALC_SQL := q'~")
# 1. 바깥 CASE → 곱할 값 1번 곱하기
a = s.index("             , CAST( CASE WHEN A.CAL_YN = 'Y'", calc0)
b = s.index("AS NUMBER(13,3) ) AS VALUE   /* 예전 GT_SCP0098_CAPA_YMD_CALC.VALUE NUMBER(13,3) 저장과 같은 반올림 */", a)
s = s[:a] + "             , CAST( NVL(A.VALUE, 0) * A.FACTOR   /* [E20261215-SCP0098FACTOR] 휴무, 가동률, 램프업, 생산 준비율 곱할 값은 기준 표 D 에서 라인 x 일 1번 계산 */\n                     " + s[b:]
# 2. A 목록
rep("""                      , D.NO_WORK
                      , D.NO_WORK_NEXTDAY
                      , D.LOAD_RATE
                      , D.RAMP_UP
                      , D.PROD_RATE
                      , D.CAL_YN
                      , D.DAYOFWEEK
                      , CAST(NULL AS NUMBER(13,3)) AS VALUE_CALC
""", """                      , D.FACTOR
""")
# 3. D 목록에 FACTOR, FS 결합
rep("""                               , XA.CAL_YN
                               , XA.DAYOFWEEK
""", """                               , CASE WHEN XA.CAL_YN = 'Y'
                                       AND FS.FACTORY_ID IS NOT NULL
                                      THEN CASE WHEN W.NO_WORK = 1 THEN 0
                                                WHEN NW.NO_WORK_NEXTDAY = 1 THEN NVL(W.LOAD_RATE / 100, 1) * NVL(W.RAMP_UP, 1) * NVL(PR.PROD_RATE / 100, 1)
                                                WHEN FS.SITE_ID = 'A001'
                                                 AND XA.DAYOFWEEK = 'MON'
                                                THEN NVL(W.LOAD_RATE / 100, 1) * NVL(W.RAMP_UP, 1) * NVL(PR.PROD_RATE / 100, 1)
                                                ELSE NVL(W.LOAD_RATE / 100, 1) * NVL(W.RAMP_UP, 1)
                                           END
                                 END AS FACTOR   /* [E20261215-SCP0098FACTOR] 예전 바깥 CASE 와 같은 분기, 값 곱하기만 바깥에서 함 */
""")
rep("""                     ON XA.BASIS_YYYYMMDD = IA.BASIS_YYYYMMDD
                        ) D
""", """                     ON XA.BASIS_YYYYMMDD = IA.BASIS_YYYYMMDD
                   LEFT JOIN ( SELECT SB.FACTORY_ID
                                    , MAX(SB.SITE_ID) AS SITE_ID
                                 FROM SCM_MST_FACTORY_SN SB
                                GROUP BY SB.FACTORY_ID ) FS
                     ON FS.FACTORY_ID = L.FACTORY_ID
                        ) D
""")
rep("""               ) A
             --  2026.11.27 AJS (START)
             , ( SELECT SB.FACTORY_ID
                      , MAX(SB.SITE_ID) AS SITE_ID
                   FROM SCM_MST_FACTORY_SN SB
                  GROUP BY SB.FACTORY_ID ) FS
         WHERE A.FACTORY_ID     = FS.FACTORY_ID(+)   /* [E20261215-SCP0098DAYJOIN] XA 달력 결합은 기준 표 D 로 옮김 */
""", """               ) A   /* [E20261215-SCP0098FACTOR] FS 공장 결합, XA 달력 결합은 기준 표 D 로 옮김 */
""")
# 4. 품목 월별 목록 쓰기 없앰 (메인 프로시저 안 첫 번째만)
m0 = s.index("    PROCEDURE P_GET_CAPA_MOBILITYIT (")
i0 = s.index("        /* #TMP_SCP0098_ITEM_LIST_YYYYMM */\n        INSERT INTO GT_SCP0098_ITEM_LIST_YYYYMM", m0)
i1 = s.index("           AND B.MONTH        <= V_END_MONTH\n        ;\n", i0) + len("           AND B.MONTH        <= V_END_MONTH\n        ;\n")
s = s[:i0] + "        /* #TMP_SCP0098_ITEM_LIST_YYYYMM : [E20261215-SCP0098NOYM] 품목 기간 목록이 품목 키만 쓰므로 INSERT 없앰, 아래 GT_SCP0098_ITEM_LIST_TERM 에서 EXISTS 로 확인 */\n" + s[i1:]
t0 = s.index("        INSERT INTO GT_SCP0098_ITEM_LIST_TERM", m0)
old = """          FROM ( SELECT DISTINCT
                        DIVISION_ID
                      , PLANT_ID
                      , FACTORY_ID
                      , OPERATION_ID
                      , LINE_ID
                      , ITEM_ID
                   FROM GT_SCP0098_ITEM_LIST_YYYYMM ) IA
"""
p = s.index(old, t0)
new = """          FROM ( SELECT DISTINCT   /* [E20261215-SCP0098NOYM] 예전 GT_SCP0098_ITEM_LIST_YYYYMM(품목 x 배정 월) 의 품목 키와 같음 */
                        A.DIVISION_ID
                      , A.PLANT_ID
                      , A.FACTORY_ID
                      , A.OPERATION_ID
                      , A.LINE_ID
                      , A.ITEM_ID
                   FROM GT_SCP0098_ITEM_LIST A
                  WHERE EXISTS ( SELECT 1
                                   FROM SCM_MST_ITEM_LINE_ASSIGN_SN B
                                  WHERE B.COMPANY_ID   = A.COMPANY_ID
                                    AND B.DIVISION_ID  = A.DIVISION_ID
                                    AND B.SITE_ID      = A.SITE_ID
                                    AND B.PLANT_ID     = A.PLANT_ID
                                    AND B.FACTORY_ID   = A.FACTORY_ID
                                    AND B.OPERATION_ID = A.OPERATION_ID
                                    AND B.LINE_ID      = A.LINE_ID
                                    AND B.ITEM_ID      = A.ITEM_ID
                                    AND B.MONTH        >= V_START_MONTH
                                    AND B.MONTH        <= V_END_MONTH ) ) IA
"""
s = s[:p] + new + s[p + len(old):]
assert s.index("INSERT INTO GT_SCP0098_ITEM_LIST_TERM", m0) < s.index("    PROCEDURE", m0 + 10)
io.open('PKG_SCP0098.BODY.AFTER7.sql', 'w', encoding='utf-8', newline='').write(s)
print(len(s), s.count('[E20261215-SCP0098FACTOR]'), s.count('[E20261215-SCP0098NOYM]'))

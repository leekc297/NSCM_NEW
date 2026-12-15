import io
s = io.open('PKG_SCP0098.BODY.AFTER4.sql', encoding='utf-8').read()
a = s.index("                 SELECT M.DIVISION_ID\n                      , M.PLANT_ID", s.index('[E20261215-SCP0098CAPAYMD]'))
b = s.index("               ) A\n             --  2026.11.27 AJS (START)\n             , ( SELECT IA.BASIS_YYYYMMDD", a)
old = s[a:b]
assert old.count('LEFT JOIN') == 3
K = ['DIVISION_ID','PLANT_ID','FACTORY_ID','OPERATION_ID','LINE_ID']
def on(x, y, ind):
    return ('\n' + ind + 'AND ').join(f'{x}.{k:<12} = {y}.{k}' for k in K)
# W, PR, NW 블록 원문을 그대로 떼어 일 단위 기준 표 D 로 옮김(M → L 로 키만 바꿈)
lj = old[old.index('                   LEFT JOIN'):]
lj = lj.replace('= M.', '= L.').replace(' = IA.BASIS_YYYYMMDD', ' = IA.BASIS_YYYYMMDD')
new = f"""                 /* [E20261215-SCP0098DAYJOIN] 월 CAPA 를 일로 펼친 769,032행에 W, PR, NW 를 하나씩 붙이던 것을
                  * 라인 x 일 기준 표 D(라인 81 x 일 396 = 32,076행)에 먼저 붙이고, 품목 측정 확인을 펼치기 전 월 행에서 함 */
                 SELECT M.DIVISION_ID
                      , M.PLANT_ID
                      , M.FACTORY_ID
                      , M.OPERATION_ID
                      , M.LINE_ID
                      , M.ITEM_ID
                      , M.VALUE
                      , D.MEASURE
                      , D.BASIS_YYYYMMDD
                      , D.NO_WORK
                      , D.NO_WORK_NEXTDAY
                      , D.LOAD_RATE
                      , D.RAMP_UP
                      , D.PROD_RATE
                      , CAST(NULL AS NUMBER(13,3)) AS VALUE_CALC
                   FROM ( SELECT M.DIVISION_ID
                               , M.PLANT_ID
                               , M.FACTORY_ID
                               , M.OPERATION_ID
                               , M.LINE_ID
                               , M.ITEM_ID
                               , M.VALUE
                               , M.YYYYMM
                               , DM.MEASURE
                            FROM GT_SCP0098_MEAS_CAPA M
                            JOIN ( SELECT DISTINCT YYYYMMDD, MEASURE FROM GT_SCP0098_DAILYCAPA_DAY ) DM
                              ON DM.YYYYMMDD = M.YYYYMM
                           WHERE EXISTS ( SELECT 1
                                            FROM GT_SCP0098_ITEM_MEASURE SA
                                           WHERE SA.DIVISION_ID  = M.DIVISION_ID
                                             AND SA.PLANT_ID     = M.PLANT_ID
                                             AND SA.FACTORY_ID   = M.FACTORY_ID
                                             AND SA.OPERATION_ID = M.OPERATION_ID
                                             AND SA.LINE_ID      = M.LINE_ID
                                             AND SA.ITEM_ID      = M.ITEM_ID
                                             AND SA.MEASURE_UI   = DM.MEASURE ) ) M
                   JOIN ( SELECT L.DIVISION_ID
                               , L.PLANT_ID
                               , L.FACTORY_ID
                               , L.OPERATION_ID
                               , L.LINE_ID
                               , IA.YYYYMMDD
                               , IA.MEASURE
                               , IA.BASIS_YYYYMMDD
                               , W.NO_WORK
                               , NW.NO_WORK_NEXTDAY
                               , W.LOAD_RATE
                               , W.RAMP_UP
                               , PR.PROD_RATE
                            FROM ( SELECT DISTINCT DIVISION_ID, PLANT_ID, FACTORY_ID, OPERATION_ID, LINE_ID
                                     FROM GT_SCP0098_MEAS_CAPA ) L
                           CROSS JOIN GT_SCP0098_DAILYCAPA_DAY IA
{lj.rstrip()}
                        ) D
                     ON {on('D','M','                    ')}
                    AND D.YYYYMMDD     = M.YYYYMM
                    AND D.MEASURE      = M.MEASURE
"""
s2 = s[:a] + new + s[b:]
# 바깥 EXISTS 는 위로 옮겼으므로 뺌
o_start = s2.index("                || '                                              WHERE EXISTS ( SELECT 1' || CHR(10)")
o_end = s2.index("AND SA.MEASURE_UI   = A.MEASURE ) )' || CHR(10)", o_start)
o_end = s2.index('\n', o_end) + 1
s2 = s2[:o_start] + "                || '                                                    )' || CHR(10)   /* [E20261215-SCP0098DAYJOIN] 품목 측정 확인은 V_CALC_SQL 안 월 행으로 옮김 */\n" + s2[o_end:]
io.open('PKG_SCP0098.BODY.AFTER5.sql', 'w', encoding='utf-8', newline='').write(s2)
print(len(s), len(s2), s2.count('[E20261215-SCP0098DAYJOIN]'))

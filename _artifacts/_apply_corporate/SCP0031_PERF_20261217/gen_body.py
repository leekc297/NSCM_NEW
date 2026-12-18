import io
D = r'C:/Projects/NSCM/_artifacts/_apply_corporate/SCP0031_PERF_20261217/'
src = io.open(D + 'body_before.sql', encoding='utf-8').read()
L = src.split('\n')
def ln(n): return L[n - 1]
# 확인: 교체 구간 앞뒤 줄
assert ln(1524).strip() == "|| '                       , ( SELECT *' || CHR(10)", ln(1524)
assert 'USE_MERGE_CARTESIAN(XA)' in ln(1525)
assert ln(1547).strip().startswith("|| '                                         , ( SELECT ROW_NUMBER() OVER (ORDER BY SB.DIVISION_ID'")
assert ln(1601).strip() == "|| '                                           )  XB' || CHR(10)"
assert ln(1602).strip().startswith("|| '                                         , ( SELECT XC.DIVISION_ID'")
assert ln(1650).strip() == "|| '                                           )  XF' || CHR(10)"
assert ln(1651).strip().startswith("|| '                                     WHERE NVL(XF.DIVISION_ID")
assert ln(1667).strip().startswith("|| '                                       AND NVL(XF.ATTRIBUTE3")
assert ln(1668).strip() == "|| '                                       AND (   XA.N = 1' || CHR(10)"
assert ln(1676).strip().endswith("C_MEASURE_NOTIN || '))))' || CHR(10)")
assert ln(1677).strip() == "|| '                                  )' || CHR(10)"
P = "         || '"
def q(s): return P + s + "' || CHR(10)"
TAG = '/* [E20261217-SCP0031PIVOT] 일 행 그대로, 주/월 행 먼저 합산 */'
COLS = ['DIVISION_ID', 'OPERATION_GROUP', 'CELL_ITEM_ID', 'ITEM_ID', 'TO_SITE', 'TO_SITE2', 'TO_BOH_QTY', 'FROM_BOH_QTY',
        'INCOTERMS', 'FROM_SITE', 'TRANSPORT_MODE_LINE', 'BOD_ID', 'ATTRIBUTE10', 'MEASURE', 'SORT_ORDER_NO', 'COLUMN_LABEL_NAME', 'ATTRIBUTE3']
I = ' ' * 49
def collist(first_prefix):
    out = [I + first_prefix + 'XC.' + COLS[0]] + [I + '     , XC.' + c for c in COLS[1:]]
    return [q(x) for x in out]
def grp(extra):
    out = [I + '     GROUP BY XC.' + COLS[0]] + [I + '            , XC.' + c for c in COLS[1:]] + [I + '            , XC.' + extra]
    return [q(x) for x in out]
head = [
    "            --  2026.12.17 [E20261217-SCP0031PIVOT] 3배 반복 결합(XA) 제거, 주/월 행 먼저 합산 (START)",
    q('                       , ( SELECT *'),
    q('                             FROM ( SELECT /*+ LEADING(XB XF) NO_MERGE(XF) USE_HASH(XF) NO_SWAP_JOIN_INPUTS(XF) */'),
    q('                                           XB.GID'),
    q('                                         , XF.PIVOT_COL'),
    q('                                         , XF.PIVOT_QTY'),
    ln(1547).replace("'                                         , ( SELECT ROW_NUMBER()", "'                                      FROM ( SELECT ROW_NUMBER()"),
]
assert head[-1] != ln(1547)
xf = [q('                                         , ( ' + TAG)]
xf += collist('SELECT ')
xf += [q(I + '     , XC.YYYYMMDD AS PIVOT_COL'), q(I + '     , XC.QTY AS PIVOT_QTY'), q(I + '  FROM GT_SCP0031_FNL  XC'), q(I + 'UNION ALL')]
# 주
xf += collist('SELECT ')
xf += [q(I + "     , ''W'' || XC.ISO_WEEK AS PIVOT_COL"), q(I + '     , SUM(CAST(XC.QTY AS NUMBER(15,2))) AS PIVOT_QTY'),
       q(I + '  FROM GT_SCP0031_FNL  XC'),
       q(I + '     , ( SELECT DISTINCT SC.YYYYMMDD'),
       q(I + '           FROM ( SELECT ISO_WEEK'),
       q(I + '                       , PARTIAL_WEEK_NAME'),
       q(I + '                       , CALENDAR_YYYY'),
       q(I + '                       , MAX(BASIS_YYYYMMDD) AS YYYYMMDD'),
       q(I + '                    FROM SCM_SYS_CALENDAR_M'),
       q(I + '                   WHERE BASIS_YYYYMMDD >= :B_FROM_YYYYMMDD1'),
       q(I + '                     AND BASIS_YYYYMMDD <= :B_TO_YYYYMMDD1'),
       q(I + '                   GROUP BY ISO_WEEK'),
       q(I + '                          , PARTIAL_WEEK_NAME'),
       q(I + '                          , CALENDAR_YYYY'),
       q(I + '                )  SC'),
       q(I + '       )  XD'),
       q(I + ' WHERE XD.YYYYMMDD(+) = SUBSTR(XC.YYYYMMDD, -8)'),
       P + I + "   AND (   (    XC.MEASURE IN (' || C_MEASURE_BAL || ')' || CHR(10)",
       q(I + '                AND XD.YYYYMMDD IS NOT NULL)'),
       P + I + "        OR XC.MEASURE NOT IN (' || C_MEASURE_NOTIN || '))' || CHR(10)"]
xf += grp('ISO_WEEK')
xf += [q(I + 'UNION ALL')]
# 월
xf += collist('SELECT ')
xf += [q(I + "     , ''M'' || XC.YYYYMM AS PIVOT_COL"), q(I + '     , SUM(CAST(XC.QTY AS NUMBER(15,2))) AS PIVOT_QTY'),
       q(I + '  FROM GT_SCP0031_FNL  XC'),
       q(I + '     , ( SELECT DISTINCT SD.YYYYMMDD'),
       q(I + '           FROM ( SELECT BASIS_YYYYMM'),
       q(I + '                       , MAX(BASIS_YYYYMMDD) AS YYYYMMDD'),
       q(I + '                    FROM SCM_SYS_CALENDAR_M'),
       q(I + '                   WHERE BASIS_YYYYMMDD >= :B_FROM_YYYYMMDD2'),
       q(I + '                     AND BASIS_YYYYMMDD <= :B_TO_YYYYMMDD2'),
       q(I + '                   GROUP BY BASIS_YYYYMM'),
       q(I + '                )  SD'),
       q(I + '       )  XE'),
       q(I + ' WHERE XE.YYYYMMDD(+) = SUBSTR(XC.YYYYMMDD, -8)'),
       P + I + "   AND (   (    XC.MEASURE IN (' || C_MEASURE_BAL || ')' || CHR(10)",
       q(I + '                AND XE.YYYYMMDD IS NOT NULL)'),
       P + I + "        OR XC.MEASURE NOT IN (' || C_MEASURE_NOTIN || '))' || CHR(10)"]
xf += grp('YYYYMM')
xf += [q('                                           )  XF')]
tailc = ["            --  2026.12.17 [E20261217-SCP0031PIVOT] (END)"]
# 원문 1525 앞줄(1524) 대체: 1524~1546 → head, 1547 → head 끝, 1548~1601 유지, 1602~1650 → xf, 1651~1667 유지, 1668~1676 삭제, 1677~ 유지
new = L[:1523] + head + L[1547:1601] + xf + L[1650:1667] + [ln(1677)] + tailc + L[1677:]
# 주의: 원문 1677 줄 바로 뒤 1678 (PIVOT ( SUM ...) 은 L[1677:] 에 포함
out = '\n'.join(new)
io.open(D + 'body_after.sql', 'w', encoding='utf-8').write(out)
print('before', len(L), 'after', len(new))

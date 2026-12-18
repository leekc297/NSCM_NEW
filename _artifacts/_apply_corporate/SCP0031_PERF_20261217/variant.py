"""SCP0031 결과 문장 시험: 프로시저 호출로 GT 를 채운 뒤 같은 세션에서 원문, V1, V2 를 돌려 시간과 해시 비교.
사용: python -u variant.py <case 번호 0|1> <원문 sql 파일> [반복 수]
"""
import sys, re, time, json, hashlib, oracledb
sys.path.insert(0, r'C:/Projects/NSCM/_artifacts/_diagnostics')
import ora

D = r'C:/Projects/NSCM/_artifacts/_apply_corporate/SCP0031_PERF_20261217/'
COLS = ['DIVISION_ID', 'OPERATION_GROUP', 'CELL_ITEM_ID', 'ITEM_ID', 'TO_SITE', 'TO_SITE2', 'TO_BOH_QTY',
        'FROM_BOH_QTY', 'INCOTERMS', 'FROM_SITE', 'TRANSPORT_MODE_LINE', 'BOD_ID', 'ATTRIBUTE10', 'MEASURE',
        'SORT_ORDER_NO', 'COLUMN_LABEL_NAME', 'ATTRIBUTE3']
I = ' ' * 45


def xd(n):
    return ('( SELECT DISTINCT SC.YYYYMMDD FROM ( SELECT ISO_WEEK, PARTIAL_WEEK_NAME, CALENDAR_YYYY, MAX(BASIS_YYYYMMDD) AS YYYYMMDD'
            ' FROM SCM_SYS_CALENDAR_M WHERE BASIS_YYYYMMDD >= :B_FROM_YYYYMMDD%d AND BASIS_YYYYMMDD <= :B_TO_YYYYMMDD%d'
            ' GROUP BY ISO_WEEK, PARTIAL_WEEK_NAME, CALENDAR_YYYY ) SC )' % (n, n))


def xe(n):
    return ('( SELECT DISTINCT SD.YYYYMMDD FROM ( SELECT BASIS_YYYYMM, MAX(BASIS_YYYYMMDD) AS YYYYMMDD'
            ' FROM SCM_SYS_CALENDAR_M WHERE BASIS_YYYYMMDD >= :B_FROM_YYYYMMDD%d AND BASIS_YYYYMMDD <= :B_TO_YYYYMMDD%d'
            ' GROUP BY BASIS_YYYYMM ) SD )' % (n, n))


def block_v1(bal, notin, xb):
    cl = ', '.join('XC.' + c for c in COLS)
    nv = '\n'.join(re.findall(r'^\s+(?:WHERE|AND) NVL\(XF\..*$', ORIG, re.M))
    return f"""                       , ( SELECT *
                             FROM ( SELECT XB.GID, XF.PIVOT_COL, XF.PIVOT_QTY
                                      FROM {xb} XB
                                         , ( SELECT {cl}, XC.YYYYMMDD AS PIVOT_COL, XC.QTY AS PIVOT_QTY
                                               FROM GT_SCP0031_FNL XC
                                             UNION ALL
                                             SELECT {cl}, 'W' || XC.ISO_WEEK, SUM(CAST(XC.QTY AS NUMBER(15,2)))
                                               FROM GT_SCP0031_FNL XC, {xd(1)} XD
                                              WHERE XD.YYYYMMDD(+) = SUBSTR(XC.YYYYMMDD, -8)
                                                AND ( ( XC.MEASURE IN ({bal}) AND XD.YYYYMMDD IS NOT NULL ) OR XC.MEASURE NOT IN ({notin}) )
                                              GROUP BY {cl}, XC.ISO_WEEK
                                             UNION ALL
                                             SELECT {cl}, 'M' || XC.YYYYMM, SUM(CAST(XC.QTY AS NUMBER(15,2)))
                                               FROM GT_SCP0031_FNL XC, {xe(2)} XE
                                              WHERE XE.YYYYMMDD(+) = SUBSTR(XC.YYYYMMDD, -8)
                                                AND ( ( XC.MEASURE IN ({bal}) AND XE.YYYYMMDD IS NOT NULL ) OR XC.MEASURE NOT IN ({notin}) )
                                              GROUP BY {cl}, XC.YYYYMM
                                           ) XF
{nv}
                                  )
"""


def block_v2(bal, notin):
    ob = ', '.join('XC.' + c for c in COLS)
    return f"""                       , ( SELECT *
                             FROM ( SELECT XG.GID, XG.YYYYMMDD AS PIVOT_COL, XG.QTY AS PIVOT_QTY
                                      FROM XG
                                    UNION ALL
                                    SELECT XG.GID, 'W' || XG.ISO_WEEK, SUM(CAST(XG.QTY AS NUMBER(15,2)))
                                      FROM XG, {xd(1)} XD
                                     WHERE XD.YYYYMMDD(+) = SUBSTR(XG.YYYYMMDD, -8)
                                       AND ( ( XG.MEASURE IN ({bal}) AND XD.YYYYMMDD IS NOT NULL ) OR XG.MEASURE NOT IN ({notin}) )
                                     GROUP BY XG.GID, XG.ISO_WEEK
                                    UNION ALL
                                    SELECT XG.GID, 'M' || XG.YYYYMM, SUM(CAST(XG.QTY AS NUMBER(15,2)))
                                      FROM XG, {xe(2)} XE
                                     WHERE XE.YYYYMMDD(+) = SUBSTR(XG.YYYYMMDD, -8)
                                       AND ( ( XG.MEASURE IN ({bal}) AND XE.YYYYMMDD IS NOT NULL ) OR XG.MEASURE NOT IN ({notin}) )
                                     GROUP BY XG.GID, XG.YYYYMM
                                  )
""", f"WITH XG AS ( SELECT DENSE_RANK() OVER (ORDER BY {ob}) AS GID, XC.MEASURE, XC.YYYYMMDD, XC.ISO_WEEK, XC.YYYYMM, XC.QTY FROM GT_SCP0031_FNL XC )\n"


def build(orig):
    lines = orig.split('\n')
    s = next(i for i, l in enumerate(lines) if l.rstrip() == '                       , ( SELECT *')
    e = next(i for i, l in enumerate(lines) if 'PIVOT ( SUM(PIVOT_QTY) FOR PIVOT_COL IN (' in l)
    seg = '\n'.join(lines[s:e])
    bal = re.search(r"XF\.MEASURE IN \(([^)]*)\)", seg).group(1)
    notin = re.search(r"XF\.MEASURE NOT IN \(([^)]*)\)", seg).group(1)
    xs = next(i for i in range(s, e) if lines[i].strip().startswith(', ( SELECT ROW_NUMBER() OVER'))
    xe_ = next(i for i in range(xs, e) if lines[i].strip() == ')  XB')
    xb = '\n'.join(lines[xs:xe_ + 1]).strip()[1:].strip()[:-len('XB')].strip()
    head, tail = '\n'.join(lines[:s]) + '\n', '\n'.join(lines[e:])
    v1 = head + block_v1(bal, notin, xb) + tail
    b2, w = block_v2(bal, notin)
    v2 = w + head + b2 + tail
    v1h = v1.replace('FROM ( SELECT XB.GID, XF.PIVOT_COL, XF.PIVOT_QTY', 'FROM ( SELECT /*+ LEADING(XB XF) NO_MERGE(XF) USE_HASH(XF) NO_SWAP_JOIN_INPUTS(XF) */ XB.GID, XF.PIVOT_COL, XF.PIVOT_QTY', 1)
    assert v1h != v1
    out = {'ORIG': orig, 'V1': v1, 'V1H': v1h, 'V2': v2}
    import os
    if os.getenv('BASE2'):
        b2 = open(os.getenv('BASE2'), encoding='utf-8').read()
        out['NEW'] = b2
        try:
            out['V3'] = shared_gid(b2); out['V4'] = late_gid(out['V3'])
        except StopIteration:
            pass
    return out


def late_gid(t):
    L = t.split('\n')
    a = next(i for i, l in enumerate(L) if 'SELECT /*+ LEADING(XB XF) NO_MERGE(XF)' in l)
    assert L[a + 1].strip() == 'XB.GID' and L[a + 4].strip() == 'FROM XGID  XB' and L[a + 5].strip().startswith(', ( /* [E20261217')
    ind = L[a][:len(L[a]) - len(L[a].lstrip())]
    sel = [L[a].replace('SELECT /*+ LEADING(XB XF) NO_MERGE(XF) USE_HASH(XF) NO_SWAP_JOIN_INPUTS(XF) */', 'SELECT ' + ', '.join('XF.%s AS K%02d' % (c, n + 1) for n, c in enumerate(COLS)) + ', XF.PIVOT_COL, XF.PIVOT_QTY')]
    assert sel[0] != L[a]
    nl5 = L[a + 5].replace(', ( /* [E20261217', '  FROM ( /* [E20261217', 1)
    w0 = next(i for i in range(a, len(L)) if L[i].strip().startswith('WHERE NVL(XF.DIVISION_ID'))
    w1 = next(i for i in range(w0, len(L)) if L[i].strip().startswith('AND NVL(XF.ATTRIBUTE3'))
    nv = L[w0:w1 + 1]
    g = next(i for i, l in enumerate(L) if l.strip() == 'WHERE IB.GID = IA.GID')
    ind2 = L[g][:len(L[g]) - len(L[g].lstrip())]
    cond = []
    for n, l in enumerate(nv):
        x = l.strip()
        for k, c in enumerate(COLS):
            x = x.replace('XF.%s,' % c, 'IB.K%02d,' % (k + 1)).replace('XB.%s,' % c, 'IA.%s,' % c)
        cond.append(ind2 + x)
    L2 = L[:a] + sel + [nl5] + L[a + 6:w0] + L[w1 + 1:g] + cond + L[g + 1:]
    return '\n'.join(L2)


def shared_gid(t):
    L = t.split('\n')
    a = next(i for i, l in enumerate(L) if 'FROM ( SELECT ROW_NUMBER() OVER (ORDER BY SA.DIVISION_ID' in l)
    b = next(i for i in range(a, len(L)) if L[i].strip() == ')  IA')
    c = next(i for i, l in enumerate(L) if 'FROM ( SELECT ROW_NUMBER() OVER (ORDER BY SB.DIVISION_ID' in l)
    d = next(i for i in range(c, len(L)) if L[i].strip() == ')  XB')
    inner = '\n'.join(L[a:b]).replace('FROM ( SELECT ROW_NUMBER()', 'SELECT ROW_NUMBER()', 1)
    ind_a = L[a][:len(L[a]) - len(L[a].lstrip())]; ind_c = L[c][:len(L[c]) - len(L[c].lstrip())]
    L2 = L[:a] + [ind_a + 'FROM XGID  IA'] + L[b + 1:c] + [ind_c + 'FROM XGID  XB'] + L[d + 1:]
    return 'WITH XGID AS ( ' + inner + ' )\n' + '\n'.join(L2)


def run(cur, sql, binds):
    t0 = time.time(); cur.execute(sql, binds); t1 = time.time()
    rows = cur.fetchall(); t2 = time.time()
    print('   exec(첫 묶음) %.2fs 나머지 받기 %.2fs' % (t1 - t0, t2 - t1), flush=True)
    ho = hashlib.md5(); hs = []
    for r in rows:
        s = repr(r); ho.update(s.encode()); hs.append(s)
    st = hashlib.md5('\n'.join(sorted(hs)).encode()).hexdigest()[:10]
    return t2 - t0, len(rows), ho.hexdigest()[:10], st


if __name__ == '__main__':
    ci = int(sys.argv[1]); ORIG = open(sys.argv[2], encoding='utf-8').read(); rep = int(sys.argv[3]) if len(sys.argv) > 3 else 2
    only = sys.argv[4].split(',') if len(sys.argv) > 4 else None
    import os; PLAN = os.getenv('PLAN') == '1'; ASH = os.getenv('ASH') == '1'
    case = json.load(open(D + 'cases.json', encoding='utf-8'))[ci]
    a = case['args']
    sqls = build(ORIG)
    for k, v in sqls.items():
        open(D + 'variant_%s.sql' % k, 'w', encoding='utf-8').write(v)
    u, p, d = ora.conn_info(); c = oracledb.connect(user=u, password=p, dsn=d); cur = c.cursor(); cur.arraysize = 1000; cur.execute('alter session set current_schema=SCM_MGR')
    if PLAN: cur.execute('alter session set statistics_level=ALL')
    rc1 = cur.var(oracledb.CURSOR); rc2 = cur.var(oracledb.CURSOR)
    t0 = time.time(); cur.callproc('PKG_SCP0031.P_SCP0031_GET_GLOBAL_PSI', a + [rc1, rc2]); print('proc %.2fs' % (time.time() - t0), flush=True)
    r1 = rc1.getvalue(); r1.arraysize = 1000; t0 = time.time(); n = len(r1.fetchall()); print('proc RC1 fetch %.2fs rows %d' % (time.time() - t0, n), flush=True)
    cur.execute('select count(*) from GT_SCP0031_FNL'); print('GT_SCP0031_FNL', cur.fetchone()[0], flush=True)
    binds = {'B_FROM_YYYYMMDD1': a[0], 'B_TO_YYYYMMDD1': a[1], 'B_FROM_YYYYMMDD2': a[0], 'B_TO_YYYYMMDD2': a[1], 'B_DIVISION_ID': a[2]}
    for i in range(rep):
        for k, v in sqls.items():
            if only and k not in only:
                continue
            b = {x: y for x, y in binds.items() if (':' + x) in v}
            try:
                el, n, ho, hs = run(cur, v, b)
                print('#%d %-4s %.2fs rows %d ord %s set %s' % (i + 1, k, el, n, ho, hs), flush=True)
                if ASH:
                    cur.execute("select sql_id from v$sql where sql_text like :t and sql_text not like '%v$sql%' order by last_active_time desc fetch first 1 rows only", [v[:60].replace('%','') + '%'])
                    sq = cur.fetchone()[0]
                    cur.execute("select sql_plan_line_id, sql_plan_operation||' '||sql_plan_options, nvl(event,'CPU'), count(*) from v$active_session_history where sql_id=:1 and session_id=sys_context('userenv','sid') and sample_time > systimestamp - numtodsinterval(:2,'second') group by sql_plan_line_id, sql_plan_operation||' '||sql_plan_options, nvl(event,'CPU') order by 4 desc", [sq, el + 3])
                    for r in cur.fetchall(): print('     ASH', r, flush=True)
                if PLAN:
                    cur.execute("select plan_table_output from table(dbms_xplan.display_cursor(null,null,'ALLSTATS LAST'))")
                    open(D + 'xplan_%s.txt' % k, 'w', encoding='utf-8').write('\n'.join(r[0] or '' for r in cur.fetchall()))
            except Exception as ex:
                print('#%d %-4s ERROR %s' % (i + 1, k, str(ex)[:300]), flush=True)

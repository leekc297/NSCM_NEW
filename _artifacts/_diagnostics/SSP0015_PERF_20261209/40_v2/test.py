# -*- coding: utf-8 -*-
import sys, pathlib, re, time
sys.path.insert(0, r"C:/Projects/NSCM/_artifacts/_diagnostics"); import ora, oracledb
H = pathlib.Path(__file__).resolve().parent
s = (H/'10_PATCH.sql').read_text(encoding='utf-8')
b = s[s.index('DECLARE\n  SRC   CLOB;'):]
b = b[:b.index('\nEND;\n/')] + '\nEND;'
b = re.sub(r"  FOR R IN \(SELECT TEXT FROM ALL_SOURCE.*?END LOOP;", "  ORG := :SRC_IN;", b, flags=re.S)
b = b[:b.index("  IF STATE = 'NEW' THEN")] + "  :SRC_OUT := SRC; :N_CHG := CHG;\nEND;"
u,p,d = ora.conn_info(); c = oracledb.connect(user=u,password=p,dsn=d); c.call_timeout=300000; k = c.cursor()
k.callproc('DBMS_OUTPUT.ENABLE', [None])
rd = lambda f: (H.parent/f).read_text(encoding='utf-8')
asis = rd('PKG_SSP0015.BODY.ASIS.sql'); tobe2 = rd('PKG_SSP0015.BODY.TOBE2.sql').replace('\r','')
def run(name, src, expect):
    o = k.var(oracledb.DB_TYPE_CLOB); n = k.var(int); t=time.time(); err=None
    try:
        k.execute(b, SRC_IN=src, SRC_OUT=o, N_CHG=n)
    except oracledb.DatabaseError as e:
        err = str(e).split('\n')[0]
    el = time.time()-t
    lv = k.var(str); st = k.var(int)
    msgs=[]
    while True:
        k.callproc('DBMS_OUTPUT.GET_LINE', (lv, st))
        if st.getvalue(): break
        msgs.append(lv.getvalue())
    out = o.getvalue().read() if o.getvalue() else None
    res = 'ERR '+err if err else ('CHG=%s eqTOBE2=%s' % (n.getvalue(), out == tobe2))
    print('[%s] %.1fs %s | expect %s' % (name, el, res, expect))
    for m in msgs: print('   ', m)
    return out
run('1 ASIS', asis, 'CHG=5 eqTOBE2=True')
# 2 mutate only inside old regions: indentation, drop comment lines, CRLF
m = asis
m = m.replace("--                                     , TB_FX_USER SB\n", "", 1)
m = m.replace("                                                        AND DIVISION_ID = A.DIVISION_ID\n", "                    AND   DIVISION_ID   =   A.DIVISION_ID   -- cloud note\n", 1)
m = m.replace("                       AND V_REAL_FLAG = 'Y'\n                     GROUP BY A.DIVISION_ID, A.PLAN_START_YYYYMMDD", "    AND V_REAL_FLAG = 'Y'\n\n -- extra\n\tGROUP BY A.DIVISION_ID, A.PLAN_START_YYYYMMDD", 1)
assert m != asis
run('2 MUTATED', m.replace('\n','\r\n'), 'CHG=5 eqTOBE2=True')
run('3 TOBE2', tobe2, 'CHG=0 eqTOBE2=True')
x = asis.replace("C.BASIS_YYYYMMDD) IA", "C.BASIS_YYYYMMDD ) IA", 1)
run('4 TOKEN DIFF', x, 'ERR ORA-20999 with 1 [중지]')
import difflib
o1 = run('1b ASIS', asis, 'diff')
d = list(difflib.unified_diff(tobe2.split('\n'), o1.split('\n'), lineterm='', n=1))
print('DIFF lines', len(d)); print('\n'.join(d[:60]))

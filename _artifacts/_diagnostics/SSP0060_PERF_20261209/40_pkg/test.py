# -*- coding: utf-8 -*-
"""10_PATCH 바꾸기 블록만 사내 ZIOUI1 에서 실행(원문은 바인드로 넣음, 컴파일 없음)"""
import sys, pathlib, re, time, difflib
sys.path.insert(0, r"C:/Projects/NSCM/_artifacts/_diagnostics"); import ora, oracledb
H = pathlib.Path(__file__).resolve().parent; D = H.parent
s = pathlib.Path(r"C:/Projects/NSCM/_artifacts/_deploy_packages/SSP0060_PERF_CLOUD_20261209/A_DB/10_PATCH.sql").read_text(encoding='utf-8')
b = s[s.index('DECLARE\n  SRC   CLOB;'):]
b = b[:b.index('\nEND;\n/')] + '\nEND;'
b = re.sub(r"  FOR R IN \(SELECT TEXT FROM ALL_SOURCE.*?END LOOP;", "  ORG := :SRC_IN;", b, flags=re.S)
b = b[:b.index("  IF STATE = 'NEW' THEN")] + "  :SRC_OUT := SRC; :N_CHG := CHG;\nEND;"
u,p,d = ora.conn_info(); c = oracledb.connect(user=u,password=p,dsn=d); c.call_timeout=300000; k = c.cursor()
k.execute("ALTER SESSION SET CURRENT_SCHEMA=SCM_MGR")
k.callproc('DBMS_OUTPUT.ENABLE', [None])
rd = lambda f: (D/f).read_text(encoding='utf-8').replace('\r', '')
asis, tobe1, tobe = rd('PKG_SSP0060.BODY.ASIS.sql'), rd('PKG_SSP0060.BODY.TOBE1.sql'), rd('PKG_SSP0060.BODY.TOBE.sql')
def run(name, src, expect):
    o = k.var(oracledb.DB_TYPE_CLOB); n = k.var(int); t = time.time(); err = None
    try: k.execute(b, SRC_IN=src, SRC_OUT=o, N_CHG=n)
    except oracledb.DatabaseError as e: err = str(e).split('\n')[0]
    el = time.time() - t; lv = k.var(str); st = k.var(int); msgs = []
    while True:
        k.callproc('DBMS_OUTPUT.GET_LINE', (lv, st))
        if st.getvalue(): break
        msgs.append(lv.getvalue())
    out = o.getvalue().read() if (not err and o.getvalue()) else None
    print('[%s] %.1fs %s | 기대 %s' % (name, el, 'ERR ' + err if err else 'CHG=%s eqTOBE=%s' % (n.getvalue(), out == tobe), expect))
    for m in msgs: print('   ', m[:150])
    return out
run('1 ASIS', asis, 'CHG=4 eqTOBE=True')
m = asis.replace("                       AND SA.YYYYMMDD < IA.YYYYMMDD) + NVL(B.BOH_QTY, 0) AS QTY", "        AND   SA.YYYYMMDD <  IA.YYYYMMDD)  -- cloud note\n\t+ NVL(B.BOH_QTY, 0) AS QTY", 1)
m = m.replace("                     , 9 AS SEQ                                                 /* MEASURE 위치와 동일하게 */\n                  FROM SSP_DNM_ESS_PACKER_STOCK_V XA", "  , 9 AS SEQ /* MEASURE 위치와 동일하게 */\n\n-- extra line\n    FROM   SSP_DNM_ESS_PACKER_STOCK_V   XA", 1)
assert m != asis
o2 = run('2 MUTATED CRLF', m.replace('\n', '\r\n'), 'CHG=4, 띄어쓰기만 다름')
if o2: print('    띄어쓰기 빼면 TOBE 와 같음', ''.join(tobe.split()) == ''.join(o2.split()))
run('3 TOBE', tobe, 'CHG=0 eqTOBE=True')
run('4 TOBE1', tobe1, 'CHG=2 eqTOBE=True')
run('5 TOKEN DIFF', asis.replace("WHEN SA.MEASURE = 'SHIP_AVAL' THEN NVL(SA.QTY, 0)", "WHEN SA.MEASURE = 'SHIP_AVAL' THEN NVL(SA.QTY,0)", 1), 'ERR ORA-20999, [중지] 1줄')

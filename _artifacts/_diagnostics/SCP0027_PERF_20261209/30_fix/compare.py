# -*- coding: utf-8 -*-
"""ASIS(PKG_SCP0027) 와 TOBE 시험 사본(PKG_SCP0027_PT) 결과 비교 · 사내 ZIOUI1 읽기 · RC1 은 행 정렬 뒤 비교(ORDER BY SORT_ORDER 만 있어 같은 값 안 순서는 정해지지 않음)"""
import sys, time, hashlib, oracledb
sys.path.insert(0, r"C:/Projects/NSCM/_artifacts/_diagnostics"); import ora
A8 = '81,40,82,81_UC,81_HM,81_ST,81_HD,81_HG'
CASES = [('ALL8', [A8,'','','','','','']), ('NULL', ['','','','','','','']), ('D81', ['81','','','','','','']),
 ('D40', ['40','','','','','','']), ('PLANT', [A8,'NJ01-P,HQ06-E','','','','','']), ('OPG_E', [A8,'','E','','','','']),
 ('OPG_P', [A8,'','P','','','','']), ('ITEM', [A8,'','','AMDMO,APCAN','','','']), ('NICK', [A8,'','','HD4','','','']), ('VALID_N', [A8,'','','','','','N'])]
u,p,d = ora.conn_info(); c = oracledb.connect(user=u,password=p,dsn=d); c.call_timeout = 900000; k = c.cursor()
k.execute("ALTER SESSION SET CURRENT_SCHEMA=SCM_MGR"); k.arraysize = 1000
def run(pkg, args):
    rcs = [k.var(oracledb.CURSOR) for _ in range(3)]; cd = k.var(str); ms = k.var(str)
    t0 = time.time(); k.callproc(pkg + '.P_SCP0027_GET_PROJECTROUTE_ELECTRODE', [None if a == '' else a for a in args] + rcs + [cd, ms])
    out = []
    for r in rcs:
        rv = r.getvalue(); rv.arraysize = 1000; rows = ['\t'.join('' if v is None else str(v) for v in x) for x in rv.fetchall()]
        out.append(rows)
    t = time.time() - t0; c.rollback(); return t, cd.getvalue(), out
bad = 0
for name, args in CASES:
    ta, ca, oa = run('PKG_SCP0027_PT', args); tb, cb, ob = run('PKG_SCP0027', args)
    eq = [sorted(oa[0]) == sorted(ob[0]), oa[1] == ob[1], oa[2] == ob[2]]
    nn = sum(1 for x in ob[0] if x.split('\t')[28] != '')
    ok = all(eq) and ca == cb; bad += 0 if ok else 1
    print(f"{name:8} {'일치' if ok else '불일치'} RC1 {len(oa[0])}/{len(ob[0])} RC2 {len(oa[1])}/{len(ob[1])} RC3 {len(oa[2])}/{len(ob[2])} 닉네임값 {nn} code {ca}/{cb} ASIS {ta:.2f}s TOBE {tb:.2f}s", flush=True)
print('불일치 케이스', bad)

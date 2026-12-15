import sys,time; sys.path.insert(0, r'C:/Projects/NSCM/tools/DbConn'); sys.path.insert(0, r'C:/Projects/NSCM/_artifacts/_apply_corporate/SCP0049_PERF_20261215_6')
import dbconn, oracledb
from eq_check import BASE
cx=dbconn.connect('tobe',write=True); c=cx.cursor()
c.execute('ALTER SESSION SET CURRENT_SCHEMA = SCM_MGR')
gts=[r[0] for r in c.execute("select table_name from all_tables where owner='SCM_MGR' and table_name like 'GT_SCP0049%' order by 1")]
def stat(n): return c.execute("select s.value from v$mystat s join v$statname n on n.statistic#=s.statistic# where n.name=:1",[n]).fetchone()[0]
for div,grp in (('81','A'),('81','ALL')):
    rc=[c.var(oracledb.DB_TYPE_CURSOR) for _ in range(4)]
    kw=dict(BASE); kw.update(P_DIVISION_ID=div,P_GROUP=grp,O_RC=rc[0],O_RC2=rc[1],O_RC3=rc[2],O_RESULT_CURSOR=rc[3])
    r0=stat('redo size'); t=time.time()
    c.callproc('PKG_SCP0049.P_GET_CAPA',keyword_parameters=kw); n=len(rc[0].getvalue().fetchall()); tp=time.time()-t
    r1=stat('redo size'); cx.commit()
    tot=0; out=[]
    for g in gts:
        k=c.execute(f"select count(*) from {g}").fetchone()[0]
        if k: out.append((g,k)); tot+=k
    print(div,grp,'proc+fetch %.2fs result rows %d redo %.1fMB GT rows total %d'%(tp,n,(r1-r0)/1048576,tot))
    for g,k in sorted(out,key=lambda x:-x[1]): print('   ',g,k)
    t=time.time()
    for g,k in out: c.execute(f"delete from {g}")
    cx.commit(); print('   delete all %.2fs'%(time.time()-t))

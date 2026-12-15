import sys,time; sys.path.insert(0, r'C:/Projects/NSCM/tools/DbConn'); sys.path.insert(0, r'C:/Projects/NSCM/_artifacts/_apply_corporate/SCP0049_PERF_20261215_6')
import dbconn, oracledb, json
from eq_check import BASE
cx=dbconn.connect('tobe',write=True); c=cx.cursor(); c.execute('ALTER SESSION SET CURRENT_SCHEMA = SCM_MGR')
def st(n): return c.execute("select s.value from v$mystat s join v$statname n on n.statistic#=s.statistic# where n.name=:1",[n]).fetchone()[0]
for grp in ('A','ALL'):
    rc=[c.var(oracledb.DB_TYPE_CURSOR) for _ in range(4)]
    kw=dict(BASE); kw.update(P_DIVISION_ID='81',P_GROUP=grp,O_RC=rc[0],O_RC2=rc[1],O_RC3=rc[2],O_RESULT_CURSOR=rc[3])
    c.callproc('PKG_SCP0049.P_GET_CAPA',keyword_parameters=kw)
    cur=rc[0].getvalue(); cur.arraysize=1000
    b0=st('bytes sent via SQL*Net to client'); cpu0=st('CPU used by this session'); t=time.time()
    rows=cur.fetchall(); tf=time.time()-t
    b1=st('bytes sent via SQL*Net to client'); cpu1=st('CPU used by this session')
    cols=[d[0] for d in cur.description]
    js=len(json.dumps([dict(zip(cols,[str(v) if v is not None else None for v in r])) for r in rows],ensure_ascii=False).encode())
    nn=sum(1 for r in rows for v in r if v is not None)
    print(grp,'rows',len(rows),'cols',len(cols),'fetch %.2fs'%tf,'server CPU %.2fs'%((cpu1-cpu0)/100),'net %.1fMB'%((b1-b0)/1048576),'json(키 포함) %.1fMB'%(js/1048576),'null 아닌 칸',nn,'전체 칸',len(rows)*len(cols))
    cx.commit()
print(cols[:15], '...', cols[-5:])

import sys, time, hashlib
sys.path.insert(0, r'C:/Projects/NSCM/tools/DbConn')
import dbconn, oracledb
from eq_check import BASE
cx = dbconn.connect('tobe', write=True); cur = cx.cursor()
cur.execute('ALTER SESSION SET CURRENT_SCHEMA = SCM_MGR')
o1 = cur.var(oracledb.DB_TYPE_CURSOR); o2 = cur.var(oracledb.DB_TYPE_CURSOR)
kw = dict(BASE); kw.update(O_RC=o1, O_RESULT_CURSOR=o2)
cur.callproc('PKG_SCP0098.P_GET_CAPA_MOBILITYIT', keyword_parameters=kw); o1.getvalue().close()
Q=open('pivot_sql_d52.sql',encoding='utf-8').read()
i=Q.index('PIVOT'); b=Q.rfind(') A',0,i)
T=Q[:b]+') A WHERE A.VALUE != 0'+Q[b+3:]
assert T.count('WHERE KK.KID = PV.KID')==1
T=T.replace('WHERE KK.KID = PV.KID','WHERE KK.KID = PV.KID(+)')
O=Q.replace('SELECT /*+ ','SELECT /*+ ABZ2O ',1); T=T.replace('SELECT /*+ ','SELECT /*+ ABZ2T ',1)
for k in range(4):
    for nm,q in (('O',O),('T',T)):
        t0=time.time(); c=cx.cursor(); c.arraysize=500; c.execute(q); r=c.fetchall()
        print(k,nm,round(time.time()-t0,2),len(r),flush=True)
c=cx.cursor(); c.execute("select substr(sql_text,12,6), executions, round(elapsed_time/executions/1e3), round(cpu_time/executions/1e3) from v$sql where sql_text like 'SELECT /*+ ABZ2%' order by 1")
for r in c: print(r)

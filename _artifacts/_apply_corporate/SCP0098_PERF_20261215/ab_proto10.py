import sys, time, hashlib
sys.path.insert(0, r'C:/Projects/NSCM/tools/DbConn')
import dbconn, oracledb
from eq_check import BASE
cx = dbconn.connect('tobe', write=True); cur = cx.cursor()
cur.execute('ALTER SESSION SET CURRENT_SCHEMA = SCM_MGR')
if 'ds0' in sys.argv: cur.execute('ALTER SESSION SET OPTIMIZER_DYNAMIC_SAMPLING = 0')
o1 = cur.var(oracledb.DB_TYPE_CURSOR); o2 = cur.var(oracledb.DB_TYPE_CURSOR)
kw = dict(BASE); kw.update(O_RC=o1, O_RESULT_CURSOR=o2)
cur.callproc('PKG_SCP0098.P_GET_CAPA_MOBILITYIT', keyword_parameters=kw); o1.getvalue().close()
Q=open('pivot_sql_d52.sql',encoding='utf-8').read(); T=open('pivot_sql_proto10.sql',encoding='utf-8').read()
tag=sys.argv[1]
O=Q.replace('SELECT /*+ ','SELECT /*+ AB%sO '%tag,1); T=T.replace('SELECT /*+ ','SELECT /*+ AB%sT '%tag,1)
for k in range(4):
    for nm,q in (('O',O),('T',T)):
        t0=time.time(); c=cx.cursor(); c.arraysize=500; c.execute(q); r=c.fetchall()
        d=[x[0] for x in c.description]
        print(k,nm,round(time.time()-t0,2),len(r),hashlib.sha1((repr(d)+repr(r)).encode()).hexdigest()[:12],flush=True)
c=cx.cursor(); c.execute("select substr(sql_text,12,8), executions, round(elapsed_time/executions/1e3), round(cpu_time/executions/1e3) from v$sql where sql_text like 'SELECT /*+ AB%s%%' order by 1"%tag)
for r in c: print(r)

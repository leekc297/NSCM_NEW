import sys, time, io, hashlib
sys.path.insert(0, r'C:/Projects/NSCM/tools/DbConn')
import dbconn, oracledb
from eq_check import BASE
cx = dbconn.connect('tobe', write=True); cur = cx.cursor()
cur.execute('ALTER SESSION SET CURRENT_SCHEMA = SCM_MGR')
if 'ds0' in sys.argv: cur.execute('ALTER SESSION SET OPTIMIZER_DYNAMIC_SAMPLING = 0')
o1 = cur.var(oracledb.DB_TYPE_CURSOR); o2 = cur.var(oracledb.DB_TYPE_CURSOR)
kw = dict(BASE); kw.update(O_RC=o1, O_RESULT_CURSOR=o2)
cur.callproc('PKG_SCP0098.P_GET_CAPA_MOBILITYIT', keyword_parameters=kw); o1.getvalue().close()
c=cx.cursor()
c.execute("select sql_fulltext from v$sql where sql_id='f5sr77z6m7w06' and rownum=1"); O=c.fetchone()[0].read()
c.execute("select sql_fulltext from v$sql where sql_id='bfkzm9gwy8419' and rownum=1"); T=c.fetchone()[0].read()
tag = sys.argv[1]
O=O.replace('SELECT /*+ ','SELECT /*+ AB%sO '%tag,1); T=T.replace('SELECT /*+ ','SELECT /*+ AB%sT '%tag,1)
for i in range(4):
    for nm, q in (('O',O),('T',T)):
        t0=time.time(); k=cx.cursor(); k.arraysize=500; k.execute(q); rows=k.fetchall()
        h=hashlib.sha1(repr(rows).encode()).hexdigest()[:10]
        print(i, nm, round(time.time()-t0,2), len(rows), h, flush=True)
c.execute("select substr(sql_text,12,6), child_number, executions, round(elapsed_time/executions/1e3), round(cpu_time/executions/1e3), plan_hash_value from v$sql where sql_text like 'SELECT /*+ AB%s%%' order by 1,2"%tag)
for r in c: print(r)

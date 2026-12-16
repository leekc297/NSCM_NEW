import sys, time, re
sys.path.insert(0, r'C:/Projects/NSCM/tools/DbConn')
import dbconn, oracledb
from eq_check import BASE
cx = dbconn.connect('tobe', write=True); cur = cx.cursor()
cur.execute('ALTER SESSION SET CURRENT_SCHEMA = SCM_MGR')
o1 = cur.var(oracledb.DB_TYPE_CURSOR); o2 = cur.var(oracledb.DB_TYPE_CURSOR)
kw = dict(BASE); kw.update(O_RC=o1, O_RESULT_CURSOR=o2)
cur.callproc('PKG_SCP0098.P_GET_CAPA_MOBILITYIT', keyword_parameters=kw); o1.getvalue().close()
c=cx.cursor()
c.execute("select sql_fulltext from v$sql where sql_id='d52ydmkp6x0f1' and rownum=1"); Q=c.fetchone()[0].read()
open('pivot_sql_d52.sql','w',encoding='utf-8').write(Q)
i=Q.index('PIVOT'); print(len(Q), Q.count('PIVOT'))
for m in re.finditer(r'PIVOT', Q): print(m.start(), repr(Q[max(0,m.start()-300):m.start()+120]))

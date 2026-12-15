import sys
sys.path.insert(0,'C:/Projects/NSCM/tools/DbConn')
import dbconn
t=dbconn.connect('tobe');c=t.cursor();c.callTimeout=60000
c.execute("select name,type from dba_dependencies where owner='SCM_MGR' and referenced_name='SCP_OPT_SHIPMENT_PLAN_PEGGING_V' order by 1");print('PEGGING_V 쓰는 객체',c.fetchall())
c.execute("select name,line,text from dba_source where owner='SCM_MGR' and upper(text) like '%SCP_OPT_SHIPMENT_PLAN_PEGGING_V%' and name not like 'ZZ%' order by 1,2")
for r in c: print('  ',r[0],r[1],r[2].strip()[:110])
c.execute("select line,text from dba_source where owner='SCM_MGR' and name='PR_SCP_PLN_INTERFACE_PLAN' and line between 425 and 525 order by line");print(''.join(f'{a}: {b}' for a,b in c))

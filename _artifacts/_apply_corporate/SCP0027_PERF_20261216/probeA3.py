import sys, io, time
sys.path.insert(0, r'C:/Projects/NSCM/tools/DbConn'); import dbconn
cx=dbconn.connect('tobe'); c=cx.cursor(); c.execute('ALTER SESSION SET CURRENT_SCHEMA = SCM_MGR')
A=io.open('branchA.sql',encoding='utf-8').read().replace('FN_GET_BUCKET_YYYYMMDD(-1)',"'20261109'")
q='SELECT /*+ GATHER_PLAN_STATISTICS */ COUNT(*) FROM ('+A+')'
t=time.time(); c.execute(q); print(c.fetchone(), round(time.time()-t,2))
c.execute("select plan_table_output from table(dbms_xplan.display_cursor(null,null,'ALLSTATS LAST'))")
for r in c: print(r[0][:200])

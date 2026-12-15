import sys, io
sys.path.insert(0, r'C:/Projects/NSCM/tools/DbConn')
import dbconn, oracledb
from eq_check import BASE
cx = dbconn.connect('tobe', write=True); cur = cx.cursor()
cur.execute('ALTER SESSION SET CURRENT_SCHEMA = SCM_MGR')
cur.execute("ALTER SESSION SET STATISTICS_LEVEL = ALL")
o1 = cur.var(oracledb.DB_TYPE_CURSOR); o2 = cur.var(oracledb.DB_TYPE_CURSOR)
kw = dict(BASE); kw.update(O_RC=o1, O_RESULT_CURSOR=o2)
cur.callproc('PKG_SCP0098_T.P_GET_CAPA_MOBILITYIT', keyword_parameters=kw)
o1.getvalue().close()
cur.execute("select sql_fulltext from v$sql where sql_fulltext like 'SELECT /*+ OPT_PARAM%' and sql_fulltext like '%NO_MERGE */ DISTINCT%' and sql_fulltext not like '%DM.MEASURE%' and sql_fulltext not like '%PSTAT%' and rownum=1"); full = cur.fetchone()[0].read().replace("SELECT /*+ OPT_PARAM","SELECT /*+ PSTAT1215B OPT_PARAM",1)
c=cx.cursor(); c.arraysize=2000; c.execute(full); c.fetchall()
c.execute("select sql_id, child_number from v$sql where sql_text like 'SELECT /*+ PSTAT1215B%' order by last_active_time desc")
sid, ch = c.fetchone()
c.execute("select plan_table_output from table(dbms_xplan.display_cursor(:1,:2,'ALLSTATS LAST -PREDICATE -NOTE'))",[sid,ch])
for r in c: print(r[0])

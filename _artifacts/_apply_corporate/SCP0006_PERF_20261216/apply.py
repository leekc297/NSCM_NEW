import sys, io
sys.path.insert(0, r'C:/Projects/NSCM/tools/DbConn'); import dbconn
cx=dbconn.connect('tobe'); c=cx.cursor(); c.execute('ALTER SESSION SET CURRENT_SCHEMA = SCM_MGR')
c.execute("select to_char(last_ddl_time,'YYYY-MM-DD HH24:MI:SS') from all_objects where owner='SCM_MGR' and object_name='PKG_SCP0006' and object_type='PACKAGE BODY'"); ddl=c.fetchone()[0]
c.execute("select text from all_source where owner='SCM_MGR' and name='PKG_SCP0006' and type='PACKAGE BODY' order by line"); db=''.join(r[0] for r in c)
f=io.open(sys.argv[1],encoding='utf-8').read()
exp=io.open(sys.argv[2],encoding='utf-8').read()
same=db.replace('\r','').rstrip()==exp.replace('\r','').rstrip()
print('LAST_DDL',ddl,'DB==expected',same,flush=True)
if not same: sys.exit('FRESH-GATE 불일치')
c.execute('CREATE OR REPLACE '+f)
c.execute("select status, to_char(last_ddl_time,'YYYY-MM-DD HH24:MI:SS') from all_objects where owner='SCM_MGR' and object_name='PKG_SCP0006' and object_type='PACKAGE BODY'"); print('after',c.fetchone())
c.execute("select line, position, text from all_errors where owner='SCM_MGR' and name='PKG_SCP0006'"); e=c.fetchall(); print('errors',len(e),e[:5])
